import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = 'AQ.Ab8RN6IcVOjFtrZYcNNkm_hWxbFJxbjGuriLnIj1lG4Rpmyhxg';
const MODELS = ['gemini-3.6-flash' ];
 

/* ---------------- HELPERS ---------------- */
async function geminiCall(model, contents, systemInstruction = null) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
  const body = { contents };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  console.log(`[AI] Calling model: ${model}`);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const data = await res.json();

  if (!res.ok) {
    console.error(`[AI] Model ${model} failed:`, data.error?.message || `HTTP ${res.status}`);
    throw new Error(data.error?.message || `HTTP ${res.status}`);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  console.log(`[AI] Model ${model} succeeded. Response length: ${text.length}`);
  return text;
}

async function geminiGenerateWithFallback(contents, systemInstruction = null) {
  if (!API_KEY) throw new Error('GEMINI_API_KEY not configured');

  let lastError = null;
  for (const model of MODELS) {
    try {
      return await geminiCall(model, contents, systemInstruction);
    } catch (e) {
      lastError = e;
      // Continue to next model
    }
  }
  throw new Error(`All models failed. Last error: ${lastError?.message}`);
}

/* ---------------- HEALTH ---------------- */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', keyPresent: !!API_KEY, models: MODELS });
});

app.get('/test-key', async (req, res) => {
  if (!API_KEY) return res.status(400).json({ ok: false, error: 'No GEMINI_API_KEY set' });
  try {
    const text = await geminiGenerateWithFallback([{ role: 'user', parts: [{ text: 'Say "Gemini API key is working" and nothing else.' }] }]);
    res.json({ ok: true, response: text });
  } catch (e) {
    console.error('[TEST] Key test failed:', e.message);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ---------------- AI ENDPOINTS ---------------- */

app.post('/ai/overview', async (req, res) => {
  const { title, statement } = req.body;
  if (!title || !statement) return res.status(400).json({ error: 'Missing title or statement' });

  const prompt = `You are a concise, encouraging DSA teaching assistant. Explain the intuition, the pattern/technique to use, and the time/space complexity for the given problem. Do NOT give away full working code or a complete step-by-step solution — give hints and structure, not the answer. Keep it under 160 words.\n\nProblem: ${title}\n\n${statement}`;

  try {
    const text = await geminiGenerateWithFallback([{ role: 'user', parts: [{ text: prompt }] }]);
    res.json({ text });
  } catch (e) {
    console.error('[OVERVIEW] Error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/ai/solution', async (req, res) => {
  const { title, statement } = req.body;
  if (!title || !statement) return res.status(400).json({ error: 'Missing title or statement' });

  const prompt = `You are a DSA teaching assistant. Give a full working JavaScript solution (a function named solve matching the described signature) plus a short explanation and complexity analysis. Keep explanation under 120 words, then show the code in a code block.\n\nProblem: ${title}\n\n${statement}`;

  try {
    const text = await geminiGenerateWithFallback([{ role: 'user', parts: [{ text: prompt }] }]);
    res.json({ text });
  } catch (e) {
    console.error('[SOLUTION] Error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/ai/tutor', async (req, res) => {
  const { title, statement, history } = req.body;
  if (!title || !statement) return res.status(400).json({ error: 'Missing title or statement' });

  const system = `You are a patient, friendly coding tutor helping a student with this exact problem:\nTitle: ${title}\nStatement: ${statement}\nGuide them with hints and clarifying explanations. Avoid dumping the full solution unless they explicitly ask for it. Keep responses under 130 words.`;

  const contents = [
    { role: 'user', parts: [{ text: system }] },
    ...history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }))
  ];

  try {
    const text = await geminiGenerateWithFallback(contents);
    res.json({ text });
  } catch (e) {
    console.error('[TUTOR] Error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/ai/interview', async (req, res) => {
  const { topic, difficulty, history, maxQuestions } = req.body;
  if (!topic || !difficulty) return res.status(400).json({ error: 'Missing topic or difficulty' });

  const system = `You are conducting a live technical interview on the topic "${topic}" at "${difficulty}" difficulty. Ask exactly one question at a time, wait for the candidate's answer, then briefly react and ask a natural follow-up or the next question. Ask a total of ${maxQuestions || 4} questions across the interview, increasing depth as it progresses. Keep each message under 90 words. After the candidate answers the ${maxQuestions || 4}th question, thank them, tell them the interview is complete, and end your message with the exact token INTERVIEW_COMPLETE on its own line.`;

  const contents = [
    { role: 'user', parts: [{ text: system }] },
    ...history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }))
  ];

  try {
    const text = await geminiGenerateWithFallback(contents);
    res.json({ text });
  } catch (e) {
    console.error('[INTERVIEW] Error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/ai/review', async (req, res) => {
  const { transcript, topic, difficulty } = req.body;
  if (!transcript || !topic || !difficulty) return res.status(400).json({ error: 'Missing transcript, topic, or difficulty' });

  const prompt = `You are grading a completed mock technical interview transcript on "${topic}" at "${difficulty}" difficulty. Respond with ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:\n{"overallScore": number (0-100), "communication": number (0-100), "problemSolving": number (0-100), "technicalDepth": number (0-100), "strengths": [string, string, string], "weaknesses": [string, string, string], "focusAreas": [string, string, string], "summary": string (2-3 sentences, direct and specific to what the candidate actually said)}\n\nTranscript:\n${transcript}`;

  try {
    const text = await geminiGenerateWithFallback([{ role: 'user', parts: [{ text: prompt }] }]);
    const clean = text.replace(/```json|```/g, '').trim();
    const review = JSON.parse(clean);
    res.json(review);
  } catch (e) {
    console.error('[REVIEW] Error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`AI Service running on port ${PORT}`));
