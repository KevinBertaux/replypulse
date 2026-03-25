# Test Protocol 0.1

## Objectif

Valider trois choses, dans cet ordre :

- est-ce que l'ICP comprend la promesse
- est-ce qu'il copie réellement les réponses
- est-ce qu'il revient ou montre un début d'intérêt pour l'offre

## ICP visé

Ce protocole vise :

- freelances et indépendants B2B
- actifs sur LinkedIn
- qui publient ou commentent déjà un peu
- qui veulent rester visibles, mais manquent de temps

## Ce qu'on cherche à observer

On ne cherche pas des compliments vagues.

On cherche :

- une compréhension rapide de la proposition de valeur
- un usage sur un vrai post LinkedIn
- une copie réelle
- un retour spontané ou un second usage
- éventuellement un clic sur l'offre bêta

## Taille d'échantillon minimale

Pour `0.1`, viser :

- `5` à `10` prospects réels
- `30` générations minimum au total

En dessous, le signal reste trop bruité.

## Deux formats de test

### Test asynchrone

Quand l'objectif est d'aller vite :

- envoi d'un message court
- lien vers la landing ou l'app
- consigne de tester sur un vrai post
- retour libre par message

### Test assisté

Quand l'objectif est de comprendre les blocages :

- appel de `10` à `15` minutes
- partage d'écran si possible
- observation de la première utilisation
- quelques questions à chaud

## Message d'approche recommandé

Message simple :

> Je teste un mini outil pour aider les freelances B2B à commenter plus vite sur LinkedIn, sans publier des réponses fades. Tu veux l'essayer sur un vrai post et me dire franchement si tu copierais ce qu'il propose ?

## Consigne à donner au testeur

Demander au testeur :

- d'ouvrir un vrai post LinkedIn
- de le coller dans ReplyPulse
- de générer plusieurs réponses
- de dire s'il copierait l'une d'elles telle quelle
- de signaler ce qui sonne trop "IA", trop vague ou inutile

## Questions à poser après usage

1. Est-ce que la promesse était claire avant même de tester ?
2. Est-ce qu'au moins une réponse était publiable telle quelle ?
3. Qu'est-ce qui t'a donné envie de copier, ou au contraire freiné ?
4. Est-ce que tu reviendrais utiliser l'outil cette semaine ?
5. À `5EUR/mois`, est-ce que tu trouves ça absurde, plausible ou intéressant ?

## Données à noter manuellement

Le produit n'a pas encore de télémétrie distante fiable. Pour `0.1`, il faut donc tenir un log manuel par testeur.

À noter :

- date
- nom ou identifiant du testeur
- fit ICP : oui/non
- compréhension immédiate : oui/non
- nombre de générations
- au moins une copie : oui/non
- réponse jugée "publiable telle quelle" : oui/non
- retour dans les `7` jours : oui/non
- clic sur l'offre : oui/non
- intérêt paiement explicite : oui/non
- verbatim utile

## Lecture des résultats

### Signal fort

- la personne comprend vite
- elle copie au moins une réponse
- elle dit qu'elle reviendrait
- elle ne trouve pas le rendu trop "ChatGPT"

### Signal moyen

- elle comprend le concept
- elle doit beaucoup éditer avant de copier
- elle trouve ça utile mais encore trop générique

### Mauvais signal

- elle ne copierait rien
- elle dit que ça sonne artificiel
- elle ne voit pas pourquoi elle reviendrait

## Règle de décision pour `0.1`

`0.1` n'est pas validée par un paiement seul.

`0.1` est surtout validée si :

- le taux de copie est bon
- il existe un minimum de répétition d'usage
- les retours qualitatifs ne décrivent pas un produit "fade" ou "robotique"

Le paiement reste un bonus utile, pas le juge principal.
