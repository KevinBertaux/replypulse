# Roadmap V1

## Objectif

Sortir une V1 testable en moins d'une semaine, obtenir du signal d'usage, puis trancher Go ou No-Go sans auto-intoxication.

## Milestones

### M0 - Repo propre

- web app Vite
- serveur local
- structure `docs/`, `legacy/`, `src/`, `server/`
- commandes de dev et build fiables

Definition of done:
- `npm run dev -- --host 0.0.0.0` fonctionne
- `npm run build` fonctionne

### M1 - Produit testable

- landing claire
- app avec 3 reponses
- historique local
- telemetrie locale
- admin avec simulateur de cout

Definition of done:
- un utilisateur peut tester sans aide
- les clics copy et upgrade sont tracables

### M2 - Monetisation beta

- lien Stripe reel
- prix affiche proprement
- CTA beta clair

Definition of done:
- l'utilisateur peut aller du test a l'intention de payer sans friction technique

### M3 - Go/No-Go

- au moins 30 generations observees
- copy rate lisible
- clics upgrade lisibles
- decision formelle prise

## Regle Go / No-Go

### Go

- `copy_rate >= 35%`
- `upgrade_click_rate >= 5%`
- erreurs faibles
- retours qualitatifs non catastrophiques

### Hold

- `copy_rate entre 20% et 35%`
- peu ou pas de clics upgrade
- besoin de retravailler prompt, pricing ou positionnement

### No-Go

- `copy_rate < 20%` apres au moins 30 generations
- les utilisateurs trouvent ca "sympa" mais ne copient pas
- aucun signal de repetition ou d'interet pricing
