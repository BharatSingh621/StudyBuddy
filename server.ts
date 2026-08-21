import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy GoogleGenAI initialization
let genAiInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAiInstance && process.env.GEMINI_API_KEY) {
    try {
      genAiInstance = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (err) {
      console.warn('Failed to initialize GoogleGenAI client:', err);
    }
  }
  return genAiInstance;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Deterministic matching fallback helper
function computeDeterministicMatches(requester: any, candidates: any[]) {
  return candidates.map((cand) => {
    // Check overlap
    const requesterCanHelp = requester.strengths.filter((s: string) => cand.needsHelp.includes(s));
    const candCanHelp = cand.strengths.filter((s: string) => requester.needsHelp.includes(s));

    let matchType = 'NO_MATCH';
    let score = 0;
    const explanations: string[] = [];

    const isTwoWay = requesterCanHelp.length > 0 && candCanHelp.length > 0;
    const isOneWayCandHelps = candCanHelp.length > 0;
    const isOneWayReqHelps = requesterCanHelp.length > 0;

    if (isTwoWay) {
      matchType = 'PERFECT_MATCH';
      score = 90 + Math.min(10, (requesterCanHelp.length + candCanHelp.length) * 3);
      explanations.push(`${cand.name} can help you with ${candCanHelp.join(', ')}.`);
      explanations.push(`You can help ${cand.name} with ${requesterCanHelp.join(', ')}.`);
    } else if (isOneWayCandHelps) {
      matchType = 'MENTOR_MATCH';
      score = 75 + Math.min(14, candCanHelp.length * 5);
      explanations.push(`${cand.name} can mentor you in ${candCanHelp.join(', ')}.`);
    } else if (isOneWayReqHelps) {
      matchType = 'MENTOR_MATCH';
      score = 70 + Math.min(14, requesterCanHelp.length * 5);
      explanations.push(`You can mentor ${cand.name} in ${requesterCanHelp.join(', ')}.`);
    } else {
      matchType = 'NO_MATCH';
      score = 30;
      explanations.push('No direct subject match found.');
    }

    // Grade affinity
    if (requester.grade === cand.grade) {
      score += 2;
      explanations.push(`Both in ${requester.grade} (aligned curriculum pacing).`);
    }

    // Availability overlap
    const commonSlots = (requester.availability || []).filter((slot: string) =>
      (cand.availability || []).includes(slot)
    );
    if (commonSlots.length > 0) {
      score += 3;
      explanations.push(`Shared study time: ${commonSlots[0]}.`);
    } else {
      explanations.push(`Complementary weekday study schedules.`);
    }

    // Cap score
    score = Math.min(99, Math.max(10, score));

    return {
      candidateId: cand.id,
      candidateName: cand.name,
      candidateGrade: cand.grade,
      matchType,
      score,
      explanations,
      canHelpSubject: candCanHelp[0] || cand.strengths[0] || 'General Peer Study',
      needsHelpSubject: requesterCanHelp[0] || cand.needsHelp[0] || 'General Support',
    };
  }).filter((m) => m.matchType !== 'NO_MATCH').sort((a, b) => b.score - a.score);
}

// AI Matching API
app.post('/api/ai/match', async (req, res) => {
  const { requester, candidates, enableAi } = req.body;

  if (!requester || !Array.isArray(candidates) || candidates.length === 0) {
    return res.json({ matches: [] });
  }

  // Filter approved & active candidates
  const eligible = candidates.filter(
    (c) => c.id !== requester.id && c.active !== false && c.status === 'approved'
  );

  if (eligible.length === 0) {
    return res.json({ matches: [] });
  }

  const ai = getGenAI();

  if (!ai || enableAi === false) {
    const fallbackResults = computeDeterministicMatches(requester, eligible);
    return res.json({ matches: fallbackResults, source: 'rule_based' });
  }

  try {
    const prompt = `You are the AI Matching Engine for "StudyBuddy Router", a school learning network.
Evaluate the compatibility between the requesting student and candidate students based strictly on the rule:
"I can help you + You can help me = Perfect Study Match".

Requesting Student:
- Name: ${requester.name}
- Grade: ${requester.grade} (${requester.section || 'General'})
- Strengths (Can teach): ${requester.strengths.join(', ')}
- Needs Help with: ${requester.needsHelp.join(', ')}
- Availability: ${(requester.availability || []).join('; ')}
- Learning Preference: ${requester.learningPreference || 'General'}

Eligible Candidates:
${eligible
  .map(
    (c, idx) => `[Candidate ${idx + 1}] ID: ${c.id}, Name: ${c.name}, Grade: ${c.grade}, Strengths: ${c.strengths.join(', ')}, Needs Help: ${c.needsHelp.join(', ')}, Availability: ${(c.availability || []).join('; ')}, Topics: ${(c.topicInterests || []).join(', ')}`
  )
  .join('\n')}

Rules:
1. "PERFECT_MATCH": Candidate can teach what requester needs AND requester can teach what candidate needs. Compatibility score 88-99%.
2. "MENTOR_MATCH": One student primarily helps the other. Compatibility score 65-87%.
3. "NO_MATCH": No meaningful overlap. Exclude or score below 50%.
4. Provide 3-5 concise, encouraging bullet points explaining why the match is great (subject synergy, grade level alignment, schedule overlap).

Respond with a valid JSON array of ranked matches.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              candidateId: { type: Type.STRING },
              candidateName: { type: Type.STRING },
              candidateGrade: { type: Type.STRING },
              matchType: { type: Type.STRING, description: 'PERFECT_MATCH or MENTOR_MATCH' },
              score: { type: Type.NUMBER, description: 'Integer score from 50 to 99' },
              explanations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Human-readable explanation bullet points',
              },
              canHelpSubject: { type: Type.STRING },
              needsHelpSubject: { type: Type.STRING },
            },
            required: ['candidateId', 'candidateName', 'matchType', 'score', 'explanations'],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '[]');
    if (Array.isArray(parsed) && parsed.length > 0) {
      return res.json({ matches: parsed, source: 'gemini_ai' });
    }
    throw new Error('Empty AI response');
  } catch (err) {
    console.warn('Gemini matching error, using fallback:', err);
    const fallbackResults = computeDeterministicMatches(requester, eligible);
    return res.json({ matches: fallbackResults, source: 'fallback' });
  }
});

// AI SOS Categorizer / Suggestion endpoint
app.post('/api/ai/categorize-sos', async (req, res) => {
  const { questionText } = req.body;
  if (!questionText) {
    return res.status(400).json({ error: 'Missing questionText' });
  }

  const ai = getGenAI();
  if (!ai) {
    return res.json({
      suggestedSubject: 'General Science',
      suggestedTopic: 'Academic Problem',
      keyConcepts: ['Key principles'],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Categorize the following student academic question into subject, topic, and 2-3 key conceptual tags:\n\n"${questionText}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedSubject: { type: Type.STRING },
            suggestedTopic: { type: Type.STRING },
            keyConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            hintForPeers: { type: Type.STRING },
          },
          required: ['suggestedSubject', 'suggestedTopic', 'keyConcepts'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (err) {
    return res.json({
      suggestedSubject: 'Academic Support',
      suggestedTopic: 'General Inquiry',
      keyConcepts: ['Concept Review'],
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyBuddy Router server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
