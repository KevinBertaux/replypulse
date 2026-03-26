# Workflow

Le workflow doit servir le projet, pas l'inverse. Ici, on optimise pour deux choses :

- limiter les déploiements inutiles sur `main`
- garder un historique simple à suivre pour un solo

## Branching

Branche longue actuelle :

- `main` : branche de production uniquement
- `release/0.1` : branche d'intégration du cycle courant

Branches courtes :

- `feat/*`
- `fix/*`
- `docs/*`
- `chore/*`

Règle :

1. on crée une branche courte depuis `release/0.1`
2. on y fait un sujet unique
3. on merge dans `release/0.1`
4. on merge `release/0.1` vers `main` seulement quand on veut un vrai deploy

Pourquoi :

- `main` ne doit pas devenir une poubelle à déploiements
- `release/0.1` sert de zone d'intégration tant que la `0.1` n'est pas stable

## Versioning

Tant que le produit n'est pas valide, on reste en numérotation pré-produit :

- `0.1` : prototype montrable
- `0.2` : bêta payable
- `0.3` : itération post-signal
- `1.0` : produit publiable et défendable

Pour les tags et releases git :

- `0.1.0`
- `0.1.1`
- `0.2.0`

Le label marketing `V1` ne doit arriver que quand il existe un minimum de cohérence produit et de parcours utilisateur.

## Convention de branches

- `docs/reframe`
- `feat/landing-repositioning`
- `feat/stripe-beta-link`
- `feat/provider-switch`
- `fix/dev-runtime`
- `chore/repo-cleanup`

## Commits

Format recommandé :

- `docs: reframe product vision and scopes`
- `feat: add stripe beta upgrade path`
- `fix: stabilize dev runtime on windows`
- `chore: archive legacy extension`

## Naming

Recommandation générale :

- repo GitHub: `replypulse`
- dossier local: `replypulse`
- pas d'espaces
- pas de majuscules
- pas de snake_case
- `kebab-case` si plusieurs mots

Comme `ReplyPulse` est un seul mot de marque, `replypulse` suffit.
