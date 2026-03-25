import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const app = express();
const port = Number(process.env.PORT || 3001);
const distDir = resolve(process.cwd(), 'dist');

app.use(express.json({ limit: '1mb' }));

app.post('/api/generate', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const stripeLink = process.env.STRIPE_PAYMENT_LINK || '';
  const post = typeof req.body?.post === 'string' ? req.body.post.trim() : '';
  const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim() : 'professionnel';
  const length = typeof req.body?.length === 'string' ? req.body.length.trim() : 'courte';

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY manquante dans .env' });
  }

  if (!post) {
    return res.status(400).json({ error: 'Le post source est requis' });
  }

  const prompt = [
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

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.8
        }
      })
    });

    const result = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: result.error?.message || 'Echec de l appel Gemini'
      });
    }

    const raw = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) {
      return res.status(502).json({ error: 'Gemini a renvoye une reponse vide' });
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.replies) || parsed.replies.length !== 3) {
      return res.status(502).json({ error: 'Format de reponse Gemini invalide' });
    }

    return res.json({
      replies: parsed.replies,
      upgradeUrl: stripeLink
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || 'Erreur serveur'
    });
  }
});

if (existsSync(distDir)) {
  app.use(express.static(distDir));

  app.get(/.*/, (_req, res) => {
    res.sendFile(resolve(distDir, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`ReplyPulse server running on http://localhost:${port}`);
});
