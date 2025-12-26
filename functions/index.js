/*************************************************
 * Imports
 *************************************************/
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const functions = require("firebase-functions");

const { onRequest, onCall, HttpsError } = require("firebase-functions/v2/https");
const { onValueCreated } = require("firebase-functions/v2/database");
const { defineSecret } = require("firebase-functions/params");

/*************************************************
 * Firebase Init
 *************************************************/
admin.initializeApp();

/*************************************************
 * Define Secrets (for v2 functions)
 *************************************************/
const geminiApiKey = defineSecret("GEMINI_API_KEY");

/*************************************************
 * Get Gemini API Key from Firebase config
 *************************************************/
const getGeminiKey = () => {
  // For v2 functions, try secrets first, then environment variables, then config
  const key = 
    geminiApiKey.value() ||
    process.env.GEMINI_API_KEY || 
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    functions.config()?.gemini?.key ||
    functions.config()?.google?.generative_ai?.api_key;
    
  if (!key) {
    console.error("❌ GEMINI_API_KEY not found in secrets, environment, or config");
    console.error("Available env vars:", Object.keys(process.env).filter(k => k.includes('GEMINI') || k.includes('GENERATIVE')));
    throw new Error("Gemini API key is not configured. Please set GEMINI_API_KEY secret using: firebase functions:secrets:set GEMINI_API_KEY");
  }
  return key;
};

/*************************************************
 * Health Check (CONFIRMED)
 *************************************************/
exports.testPing = onRequest(
  { 
    region: "europe-west1",
    cors: true,
    memory: "256MiB",
    timeoutSeconds: 60,
    maxInstances: 10
  },
  (req, res) => {
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    
    res.json({ 
      status: "success",
      message: "✅ Functions are alive",
      timestamp: new Date().toISOString(),
      region: "europe-west1"
    });
  }
);

/*************************************************
 * Helper: Analyze complaint with Gemini AI
 *************************************************/
async function analyzeComplaintWithAI(title, description) {
  try {
    const apiKey = getGeminiKey();
    if (!apiKey) {
      console.error("❌ Gemini API key is missing");
      return null;
    }
    
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are an AI assistant helping customer support managers.

Analyze the following complaint and respond ONLY in valid JSON.

Choose category from:
Order Issue, Payment Issue, Service Quality, Technical Problem,
Harassment / Misbehavior, Refund / Cancellation, Other

Choose emotion from:
Calm, Frustrated, Angry, Distressed

Choose priority from:
Low, Medium, High, Critical

Complaint:
Title: ${title}
Description: ${description}

Respond ONLY with JSON in this format:
{
  "summary": "",
  "category": "",
  "emotion": "",
  "priority": ""
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text();

    // Clean up JSON response
    let cleaned = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .replace(/^[^{]*/, "") // Remove any text before first {
      .replace(/[^}]*$/, "") // Remove any text after last }
      .trim();

    // Try to parse JSON
    try {
      const parsed = JSON.parse(cleaned);
      
      // Validate required fields
      if (!parsed.summary || !parsed.category || !parsed.emotion || !parsed.priority) {
        console.error("❌ Invalid AI response structure:", parsed);
        return null;
      }
      
      return parsed;
    } catch (parseError) {
      console.error("❌ Failed to parse AI response:", parseError);
      console.error("Raw response:", rawText);
      return null;
    }
  } catch (error) {
    console.error("❌ Gemini analysis failed:", error);
    console.error("Error details:", error.message, error.stack);
    return null;
  }
}

/*************************************************
 * RTDB Trigger: Auto analyze on new complaint
 *************************************************/
exports.onComplaintCreated = onValueCreated(
  {
    ref: "/complaints/{complaintId}",
    region: "europe-west1",
    instance: "ai-complaint-analyzer-d0bc1-default-rtdb",
    memory: "512MiB",
    timeoutSeconds: 300,
    maxInstances: 10,
    secrets: [geminiApiKey]
  },
  async (event) => {
    const complaintId = event.params.complaintId;
    const complaint = event.data.val();

    console.log("🔥 New complaint detected:", complaintId);

    if (!complaint?.title || !complaint?.description) return;
    if (complaint.aiAnalysis) return;

    const aiAnalysis = await analyzeComplaintWithAI(
      complaint.title,
      complaint.description
    );

    if (!aiAnalysis) {
      console.error("❌ Failed to analyze complaint:", complaintId);
      return;
    }

    await admin
      .database()
      .ref(`complaints/${complaintId}/aiAnalysis`)
      .set({
        ...aiAnalysis,
        analyzedAt: Date.now(),
      });

    console.log("✅ Auto analysis saved");
  }
);

/*************************************************
 * Callable Function: Manual Re-analysis
 *************************************************/
exports.reanalyzeComplaint = onCall(
  { 
    region: "europe-west1",
    cors: true,
    memory: "512MiB",
    timeoutSeconds: 300,
    maxInstances: 10,
    secrets: [geminiApiKey]
  },
  async (request) => {
    console.log("🔄 Manual re-analysis called");
    console.log("Request data:", request.data);

    const complaintId = request.data?.complaintId;
    if (!complaintId) {
      console.error("❌ Missing complaintId in request");
      throw new HttpsError("invalid-argument", "complaintId is required");
    }

    const snap = await admin
      .database()
      .ref(`complaints/${complaintId}`)
      .get();

    if (!snap.exists()) {
      throw new HttpsError("not-found", "Complaint not found");
    }

    const complaint = snap.val();

    if (!complaint.title || !complaint.description) {
      throw new HttpsError(
        "invalid-argument",
        "Complaint missing title or description"
      );
    }

    const aiAnalysis = await analyzeComplaintWithAI(
      complaint.title,
      complaint.description
    );

    if (!aiAnalysis) {
      throw new HttpsError(
        "resource-exhausted",
        "AI analysis failed. Try again later."
      );
    }

    await admin
      .database()
      .ref(`complaints/${complaintId}/aiAnalysis`)
      .set({
        ...aiAnalysis,
        analyzedAt: Date.now(),
      });

    return { success: true, aiAnalysis };
  }
);
