import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { buildPrompt, createApp, parseGeminiReplies, readGenerateInput } from './app.js';

describe('server/app', () => {
  it('trims and defaults generate input values', () => {
    expect(readGenerateInput({
      post: '  Un post utile  ',
      tone: '  incisif  ',
      length: ''
    })).toEqual({
      post: 'Un post utile',
      tone: 'incisif',
      length: 'courte'
    });
  });

  it('builds a constrained prompt and truncates long posts', () => {
    const longPost = 'x'.repeat(4500);
    const prompt = buildPrompt({
      post: longPost,
      tone: 'chaleureux',
      length: 'moyenne'
    });

    expect(prompt).toContain('Ton demande: chaleureux.');
    expect(prompt).toContain('Longueur demandee: moyenne.');
    expect(prompt).toContain('retourne exactement 3 commentaires differents');
    expect(prompt.endsWith('x'.repeat(4000))).toBe(true);
  });

  it('extracts 3 replies from a valid Gemini payload', () => {
    expect(parseGeminiReplies({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({ replies: ['a', 'b', 'c'] })
          }]
        }
      }]
    })).toEqual(['a', 'b', 'c']);
  });

  it('returns health information on the root route', async () => {
    const app = createApp();

    const response = await request(app).get('/').expect(200);

    expect(response.body).toMatchObject({
      service: 'replypulse-api',
      status: 'ok'
    });
  });

  it('returns 500 when the Gemini API key is missing', async () => {
    const app = createApp({ env: {} });

    const response = await request(app)
      .post('/api/generate')
      .send({ post: 'Un post' })
      .expect(500);

    expect(response.body).toEqual({
      error: 'GEMINI_API_KEY manquante dans .env'
    });
  });

  it('returns 400 when the source post is missing', async () => {
    const app = createApp({ env: { GEMINI_API_KEY: 'test-key' } });

    const response = await request(app)
      .post('/api/generate')
      .send({ tone: 'incisif' })
      .expect(400);

    expect(response.body).toEqual({
      error: 'Le post source est requis'
    });
  });

  it('returns replies and upgradeUrl on a successful Gemini call', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                replies: ['Premiere', 'Deuxieme', 'Troisieme']
              })
            }]
          }
        }]
      })
    });

    const app = createApp({
      env: {
        GEMINI_API_KEY: 'secret',
        STRIPE_PAYMENT_LINK: 'https://stripe.test/replypulse'
      },
      fetchImpl
    });

    const response = await request(app)
      .post('/api/generate')
      .send({
        post: '  Un post sur la constance  ',
        tone: 'incisif',
        length: 'moyenne'
      })
      .expect(200);

    expect(response.body).toEqual({
      replies: ['Premiere', 'Deuxieme', 'Troisieme'],
      upgradeUrl: 'https://stripe.test/replypulse'
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0][0]).toContain('key=secret');

    const upstreamBody = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(upstreamBody.contents[0].parts[0].text).toContain('Ton demande: incisif.');
    expect(upstreamBody.contents[0].parts[0].text).toContain('Un post sur la constance');
  });

  it('maps upstream API errors to the same status code', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({
        error: {
          message: 'Quota depasse'
        }
      })
    });

    const app = createApp({
      env: { GEMINI_API_KEY: 'secret' },
      fetchImpl
    });

    const response = await request(app)
      .post('/api/generate')
      .send({ post: 'Un post' })
      .expect(429);

    expect(response.body).toEqual({
      error: 'Quota depasse'
    });
  });

  it('returns 502 when Gemini returns an empty payload', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [] })
    });

    const app = createApp({
      env: { GEMINI_API_KEY: 'secret' },
      fetchImpl
    });

    const response = await request(app)
      .post('/api/generate')
      .send({ post: 'Un post' })
      .expect(502);

    expect(response.body).toEqual({
      error: 'Gemini a renvoye une reponse vide'
    });
  });

  it('returns 502 when Gemini returns invalid JSON', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{ text: 'not-json' }]
          }
        }]
      })
    });

    const app = createApp({
      env: { GEMINI_API_KEY: 'secret' },
      fetchImpl
    });

    const response = await request(app)
      .post('/api/generate')
      .send({ post: 'Un post' })
      .expect(502);

    expect(response.body).toEqual({
      error: 'Gemini a renvoye un JSON invalide'
    });
  });

  it('returns 502 when Gemini does not return exactly 3 replies', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({ replies: ['Seulement une'] })
            }]
          }
        }]
      })
    });

    const app = createApp({
      env: { GEMINI_API_KEY: 'secret' },
      fetchImpl
    });

    const response = await request(app)
      .post('/api/generate')
      .send({ post: 'Un post' })
      .expect(502);

    expect(response.body).toEqual({
      error: 'Format de reponse Gemini invalide'
    });
  });

  it('returns 500 when the upstream call throws', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('Boom'));

    const app = createApp({
      env: { GEMINI_API_KEY: 'secret' },
      fetchImpl
    });

    const response = await request(app)
      .post('/api/generate')
      .send({ post: 'Un post' })
      .expect(500);

    expect(response.body).toEqual({
      error: 'Boom'
    });
  });
});
