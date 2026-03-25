# ReplyPulse

ReplyPulse est un dépôt de cadrage et de validation produit, pas encore un produit vendable.

L'hypothèse centrale est simple :

> des freelances et indépendants B2B actifs sur LinkedIn paieront pour obtenir 3 réponses publiables à partir d'un post, plus vite et sans sonner générique.

Le dépôt contient aujourd'hui :

- un prototype de landing
- un prototype d'app de génération
- une page admin locale pour lire quelques signaux et simuler les coûts
- les artefacts de l'ancienne extension Chrome rangés dans `legacy/`
- la documentation de cadrage pour les cycles `0.1` et `0.2`

## État du projet

- socle technique : présent
- promesse produit : encore à affiner
- cible exacte : cadrée, à valider sur le terrain
- paiement : non branché
- fournisseur IA : non tranché
- production : pas prête

Le point important : on a du code, mais pas encore une offre nette. La priorité n'est pas d'ajouter des fonctionnalités. La priorité est de rendre le projet compréhensible, montrable, puis mesurable.

Décisions de cadrage actuelles :

- ICP prioritaire : freelances et indépendants B2B actifs sur LinkedIn
- angle principal : gain de temps
- promesse secondaire : rester pertinent sans sonner générique
- validation `0.1` : copie + retour d'usage + répétition ; paiement en signal secondaire

## Documentation utile

- [Vision produit](docs/VISION.md)
- [Définition de l'ICP](docs/ICP.md)
- [Roadmap](docs/ROADMAP.md)
- [Protocole de test 0.1](docs/TEST_PROTOCOL.md)
- [Workflow git](docs/WORKFLOW.md)
- [Scope 0.1](docs/scopes/0.1.md)
- [Scope 0.2](docs/scopes/0.2.md)
- [Backlog](docs/scopes/backlog.md)

## Démarrage local

1. Copier `.env.example` vers `.env`
2. Remplir `GEMINI_API_KEY`
3. Optionnel: remplir `STRIPE_PAYMENT_LINK`
4. Lancer `npm install`
5. Lancer `npm run dev -- --host 0.0.0.0`

## Pages disponibles

- `/` : landing prototype
- `/app.html` : prototype de l'app
- `/admin.html` : lecture locale des stats et simulateur de coût
- `/v1-plan.html` : ancienne page de plan, à traiter comme support interne

## Ports en dev

- `5173` : frontend Vite
- `3001` : API locale

Le frontend appelle l'API via `/api` et Vite proxifie vers `3001`.

## Structure du repo

- `src/` : frontend Vite
- `server/` : API locale
- `docs/` : vision, roadmap, workflow, scopes
- `legacy/` : anciens artefacts de l'extension Chrome
- `scripts/` : scripts utilitaires locaux

## Ce qu'on n'affirme pas encore

- ce repo ne prouve pas encore qu'il existe un vrai marché
- ce repo ne contient pas encore une V1 publiable sans honte
- ce repo n'a pas encore de parcours de paiement finalisé
