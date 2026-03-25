# Workflow

## Git

Recommendation pour un solo:

- une branche longue: `main`
- branches courtes: `feat/*`, `fix/*`, `chore/*`, `docs/*`
- merge rapide vers `main`

Je ne recommande pas une branche par version au stade actuel. C'est trop de ceremonie pour trop peu de valeur.

## Versioning

Recommendation:

- langage produit: `V1`, `V2`
- langage repo/releases: `0.1.0`, `0.2.0`, `0.3.0`
- passage a `1.0.0` seulement quand le produit est publiquement vendable sans honte technique majeure

Exemple:

- `0.1.0`: landing + app + serveur
- `0.2.0`: admin + pricing
- `0.3.0`: billing + provider switch
- `1.0.0`: V1 commercialisable

## Convention de branches

- `feat/admin-cost-simulator`
- `feat/provider-switch`
- `fix/dev-host-args`
- `chore/move-legacy-extension`
- `docs/v1-roadmap`

## Commits

Format recommande:

- `feat: add admin cost simulator`
- `fix: forward host args to vite dev server`
- `chore: move old chrome extension files into legacy`
- `docs: add v1 roadmap and scopes`

## Naming

Recommendation generale:

- repo GitHub: `replypulse`
- dossier local: `replypulse`
- pas d'espaces
- pas de majuscules
- pas de snake_case
- privilegier `lowercase-kebab-case` si plusieurs mots

Comme `ReplyPulse` est un seul mot de marque, `replypulse` suffit.
