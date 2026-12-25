# portfolio

**Site en ligne : <https://rekocorp.github.io/portfolio/>**

Une grande carte de tous les domaines, avec l'IA au cœur. Plus on
zoome, plus elle se découpe : continents, familles, domaines. Chaque projet est
une montagne. On l'ouvre, et ses points essentiels apparaissent : le problème,
les erreurs, les décisions et ce qui a été appris.

HTML, CSS, JavaScript et WebGL natifs : rien à installer, rien à compiler.

## Ajouter un projet

Un seul fichier à modifier : `contenu/projets.json`. La montagne, sa place, sa
hauteur et son sentier se créent seuls. Modèle dans le
[guide de modification](documentation/guide-modification.md).

## Voir la page sur votre ordinateur

Dans le dossier du projet, avec Python installé :

```
python3 -m http.server 8000 --bind 127.0.0.1
```

Sous Windows, remplacez `python3` par `python`.
Ouvrez ensuite <http://127.0.0.1:8000>. Pour arrêter : `Ctrl + C`.
Un double-clic sur `index.html` ne suffit pas : les navigateurs bloquent alors
le chargement des scripts et des contenus.

## Où modifier quoi

| Je veux changer... | J'ouvre... |
|---|---|
| Un projet ou ses étapes | `contenu/projets.json` |
| Un domaine, une famille, une couleur | `contenu/domaines.json` |
| Ma vision, mes principes | `contenu/boussole.json` |
| Le nom, la phrase d'accueil, le contact | `index.html` |
| Une couleur de l'interface | `styles/variables.css` |
| La forme du monde | `scripts/calculer-relief.js` |

## Publier

Tout ce qui arrive sur la branche `main` est publié en une minute environ.
Essayez donc vos changements sur votre ordinateur avant.

## Aller plus loin

- [Architecture](documentation/architecture.md) : rôle des fichiers, trajet des données
- [Guide de modification](documentation/guide-modification.md) : les gestes courants
- [Journal des décisions](documentation/journal-decisions.md) : les choix et leurs raisons

## Deux règles

1. **Vérité.** Rien d'inventé. Un domaine sans projet le dit clairement.
2. **Vie privée.** Ce dépôt est public, historique compris. N'y mettez aucun
   mot de passe, aucune donnée privée, aucun plan ou détail d'un employeur.
