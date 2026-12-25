# portfolio

**Site en ligne : <https://rekocorp.github.io/portfolio/>**

Un registre de preuves, de décisions et de responsabilités.
HTML, CSS et JavaScript natifs : rien à installer, rien à compiler.

## Voir la page sur votre ordinateur

Dans le dossier du projet, avec Python installé :

```
python3 -m http.server 8000 --bind 127.0.0.1
```

Sous Windows, remplacez `python3` par `python`.
Ouvrez ensuite <http://127.0.0.1:8000>. Pour arrêter : `Ctrl + C`.

Un double-clic sur `index.html` ne suffit pas : par sécurité, les navigateurs
empêchent alors la page de charger ses scripts et ses contenus.

## Où modifier quoi

| Je veux changer... | J'ouvre... |
|---|---|
| Une preuve, une décision, un échec, une valeur... | `contenu/` : un fichier par espace |
| Mon nom, ma déclaration, mon contact | `index.html` |
| Une couleur, une taille, un espacement | `styles/variables.css` |
| L'apparence du menu, des sceaux ou des cartes | `styles/composants.css` |
| La mise en page propre à un espace | `styles/espaces.css` |
| Les champs affichés dans une carte | `scripts/afficher-sections.js` |

## Publier

Tout ce qui arrive sur la branche `main` est publié par GitHub Pages en quelques
minutes. Essayez donc vos changements sur votre ordinateur avant.

## Aller plus loin

- [Architecture](documentation/architecture.md) : rôle des fichiers, trajet des données
- [Guide de modification](documentation/guide-modification.md) : les gestes courants
- [Journal des décisions](documentation/journal-decisions.md) : les choix et leurs raisons

## Deux règles

1. **Vérité.** Rien d'inventé. Ce qui manque reste écrit `[À COMPLÉTER : ...]`.
2. **Vie privée.** Ce dépôt est public, historique compris. N'y mettez aucun
   mot de passe, aucune donnée privée, aucune information d'un client sans son accord.
