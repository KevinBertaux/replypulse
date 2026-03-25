# Roadmap

Cette roadmap part d'un constat simple : on a un socle, pas encore un produit.

## Phase 0 - Recadrage

Objectif :

- remettre la doc en adéquation avec le projet réel
- choisir une cible initiale unique
- choisir une promesse centrale unique
- définir ce que `0.1` veut dire concrètement

Critères de sortie :

- un humain externe comprend le projet en moins de 30 secondes
- on sait dire pour qui ReplyPulse existe en premier
- on sait ce qu'on cherche à mesurer avant d'ajouter de nouvelles features

## Release 0.1 - Prototype montrable

Objectif :

- avoir une landing et une app qui racontent la même histoire
- permettre à 5 à 10 prospects de tester le concept sans explication longue
- mesurer si les réponses sont vraiment copiées

Contenu cible :

- une promesse claire
- une cible claire
- une app qui prend un post, un ton, une longueur, et renvoie 3 réponses
- une télémétrie simple : visite, génération, copie, clic upgrade
- un protocole de test manuel

Critères de sortie :

- on peut envoyer un lien à un prospect sans devoir l'accompagner en visio
- au moins 30 générations réelles ont été observées
- on sait lire un `copy_rate` sans bricolage

## Release 0.2 - Bêta payable

Objectif :

- brancher un chemin de paiement simple
- vérifier qu'il existe un début d'intention à payer

Contenu cible :

- vrai pricing bêta
- vrai lien Stripe
- message d'upgrade cohérent avec la promesse
- texte produit moins confus

Critères de sortie :

- un prospect peut tester puis payer sans aide technique
- on peut mesurer `upgrade_click_rate`
- on sait si la promesse mérite d'être poussée ou non

## Go / Hold / No-Go

### Go

- `copy_rate >= 35%`
- au moins `5` utilisateurs réels ont testé
- au moins `2` sessions de retour ou demandes de continuer
- au moins `1` signal de paiement crédible

### Hold

- `copy_rate` entre `20%` et `35%`
- commentaires utiles mais output jugé encore trop générique
- besoin de retravailler le positionnement ou la qualité des réponses

### No-Go

- `copy_rate < 20%` après un minimum de `30` générations
- feedback récurrent : "sympa mais je ne publierais pas ça"
- aucune répétition d'usage
- aucun intérêt pricing, même faible
