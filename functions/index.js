/*************************************************
 * Imports
 *************************************************/
const admin = require("firebase-admin");
const OpenAI = require("openai");

const { onRequest, onCall, HttpsError } = require("firebase-functions/v2/https");
const { onValueCreated } = require("firebase-functions/v2/database");
const { defineString } = require("firebase-functions/params");

/*************************************************
 * Firebase Init
 *************************************************/
admin.initializeApp();

/*************************************************
 * Secrets (Firebase Params)
 *************************************************/
const OPENAI_API_KEY = defineString("OPENAI_API_KEY");

/*************************************************
 * Health Check (CONFIRMED)
 *************************************************/
exports.testPing = onRequest((req, res) => {
  res.send("✅ Functions are alive");
});

/*************************************************
 * Helper: Analyze complaint with OpenAI
 *************************************************/
async function analyzeComplaintWithAI(title, description) {
  try {
    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY.value(),
    });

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

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful AI assistant." },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    });

    const rawText = response.choices[0].message.content;

    const cleaned = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch (error) {
    console.error("❌ OpenAI analysis failed:", error);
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

    if (!aiAnalysis) return;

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
  { region: "europe-west1" },
  async (request) => {
    console.log("🔄 Manual re-analysis called");

    const complaintId = request.data?.complaintId;
    if (!complaintId) {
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
