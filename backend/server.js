import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import Groq from 'groq-sdk';
import axios from 'axios';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Groq SDK
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// --- HEALTH CHECK ENDPOINTS ---
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'ResolVia AI Backend' });
});

app.get('/', (req, res) => {
  res.send('<h1>ResolVia AI Backend is Running</h1><p>Send POST requests to /api/analyze</p>');
});

// --- AI ANALYSIS ENDPOINT ---
app.post('/api/analyze', async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a professional complaint analyzer. Respond only with JSON.'
        },
        {
          role: 'user',
          content: `
Analyze this complaint and return exactly this JSON format:
{
  "summary": "Short 1-sentence summary",
  "category": "One of: Order Issue, Payment Issue, Service Quality, Technical Problem, Harassment / Misbehavior, Refund / Cancellation, Other",
  "emotion": "One of: Calm, Frustrated, Angry, Distressed",
  "priority": "One of: Low, Medium, High, Critical",
  "reasoning": "Brief explanation of analysis"
}

Complaint Title: ${title}
Complaint Description: ${description}
          `
        }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(chatCompletion.choices[0]?.message?.content || '{}');
    
    res.json({
      success: true,
      analysis,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Groq AI Analysis Failed:', error);
    res.status(500).json({ 
      error: 'AI analysis failed', 
      details: error.message 
    });
  }
});

// --- HUGGINGFACE AUXILIARY (Optional) ---
app.post('/api/sentiment-raw', async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text required' });

  try {
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english',
      { inputs: text },
      { headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` } }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'HuggingFace inference failed', details: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 ResolVia AI Backend running on port ${PORT}`);
  console.log(`Health Check: http://localhost:${PORT}/health`);
});
