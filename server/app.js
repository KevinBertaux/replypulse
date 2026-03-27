import express from 'express';

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function safeJsonParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function safeBodyValue(value, fallback) {
  return typeof value === 'string' ? value.trim() || fallback : fallback;
}

export function readGenerateInput(body = {}) {
  return {
    post: typeof body?.post === 'string' ? body.post.trim() : '',
    tone: safeBodyValue(body?.tone, 'professionnel'),
    length: safeBodyValue(body?.length, 'courte')
  };
}

export function buildPrompt({ post, tone, length }) {
  return [
    'Tu aides un professionnel a repondre a un post public avec un commentaire naturel.',
    `Ton demande: ${tone}.`,
    `Longueur demandee: ${length}.`,
    'Regles:',
    '- retourne exactement 3 commentaires differents',
    '- pas de hashtags',
    '- pas d emojis',
    "- pas de banalites du type 'super post'",
    '- chaque commentaire doit etre publiable tel quel',
    '- reste court, concret et fluide',
    '- retourne uniquement un JSON valide au format {"replies":["...","...","..."]}',
    '',
    'Post source:',
    post.slice(0, 4000)
  ].join('\n');
}

export function parseGeminiReplies(result) {
  const raw = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) {
    throw new HttpError(502, 'Gemini a renvoye une reponse vide');
  }

  const parsed = safeJsonParse(raw);
  if (!parsed) {
    throw new HttpError(502, 'Gemini a renvoye un JSON invalide');
  }

  if (!Array.isArray(parsed.replies) || parsed.replies.length !== 3) {
    throw new HttpError(502, 'Format de reponse Gemini invalide');
  }

  return parsed.replies;
}

export async function fetchGeminiReplies({ apiKey, post, tone, length, fetchImpl = fetch }) {
  const response = await fetchImpl(`${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt({ post, tone, length }) }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.8
      }
    })
  });

  const result = await response.json();
  if (!response.ok) {
    throw new HttpError(response.status, result?.error?.message || 'Echec de l appel Gemini');
  }

  return parseGeminiReplies(result);
}

export function createApp({ env = process.env, fetchImpl = fetch } = {}) {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({
      service: 'replypulse-api',
      status: 'ok',
      note: 'Le frontend de dev est servi par Vite sur http://localhost:5173'
    });
  });

  app.post('/api/generate', async (req, res) => {
    const apiKey = env.GEMINI_API_KEY;
    const stripeLink = env.STRIPE_PAYMENT_LINK || '';
    const { post, tone, length } = readGenerateInput(req.body);

    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY manquante dans .env' });
    }

    if (!post) {
      return res.status(400).json({ error: 'Le post source est requis' });
    }

    try {
      const replies = await fetchGeminiReplies({
        apiKey,
        post,
        tone,
        length,
        fetchImpl
      });

      return res.json({
        replies,
        upgradeUrl: stripeLink
      });
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message });
      }

      return res.status(500).json({
        error: error.message || 'Erreur serveur'
      });
    }
  });

  return app;
}
