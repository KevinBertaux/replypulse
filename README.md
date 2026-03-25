# ReplyPulse

ReplyPulse est une web app minimaliste pour generer 3 reponses professionnelles a partir d'un post source.

## Demarrage

1. Copier `.env.example` vers `.env`
2. Remplir `GEMINI_API_KEY`
3. Optionnel: remplir `STRIPE_PAYMENT_LINK`
4. Lancer `npm install`
5. Lancer `npm run dev -- --host 0.0.0.0`

## Pages

- `/` : landing
- `/app.html` : app
- `/admin.html` : admin et simulateur de cout
- `/v1-plan.html` : plan V1

## Ports en dev

- `5173` : frontend Vite
- `3001` : API locale

Le frontend appelle l'API via `/api` et Vite proxifie vers `3001`.

## Structure

- `src/` : frontend Vite
- `server/` : API serveur
- `docs/` : roadmap, scopes, workflow
- `legacy/` : anciens artefacts de l'extension Chrome

## Etat

- V1 produit: en cours
- Billing: a brancher
- A/B test provider: non fait
