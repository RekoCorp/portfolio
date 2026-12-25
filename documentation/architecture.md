# Architecture

## L'idée

Trois questions, trois dossiers :

- **Ce que je dis** : `contenu/`
- **À quoi cela ressemble** : `styles/`
- **Comment cela fonctionne** : `scripts/`

On peut donc changer un texte sans toucher au code, et une couleur sans toucher
aux textes.

## Trajet des données

```
index.html                    déclare une zone data-contenu="preuves"
   ↓
scripts/principal.js          trouve chaque zone et lance son remplissage
   ↓
scripts/charger-contenu.js    lit contenu/preuves.json et vérifie sa forme
   ↓
scripts/afficher-sections.js  crée une carte par élément
   ↓
la page                       affiche les cartes, ou un message d'erreur clair
```

## Rôle de chaque fichier

| Fichier | Rôle |
|---|---|
| `index.html` | Squelette, déclaration, contact, données pour les machines |
| `contenu/preuves.json` | Problème, action, résultat, utilisateur, lien |
| `contenu/decisions.json` | Options, choix, risque accepté, conséquence |
| `contenu/echecs.json` | Erreur, cause, correction, renforcement |
| `contenu/atelier.json` | Part de l'humain et part de l'IA par projet |
| `contenu/ancrage.json` | Savoir-faire, culture, lieu, transmission |
| `contenu/boussole.json` | Ce que je défends, ce que je ne délègue pas |
| `styles/variables.css` | Valeurs réglables : couleurs, tailles, espacements |
| `styles/base.css` | Règles générales de la page |
| `styles/composants.css` | Menu, cartes, messages |
| `scripts/principal.js` | Point d'entrée |
| `scripts/charger-contenu.js` | Lecture et vérification des fichiers JSON |
| `scripts/afficher-sections.js` | Création des cartes et liste des champs |
| `medias/` | Images et documents (`.gitkeep` garde le dossier vide dans Git) |

## Quand quelque chose casse

| Situation | Ce que montre la page |
|---|---|
| Fichier JSON absent | « Fichier introuvable », avec son nom |
| Virgule ou guillemet oublié | « mal écrit », avec le nom du fichier |
| Champ oublié ou vide | `[À COMPLÉTER : champ ... absent ou vide]` |
| JavaScript inactif, ou double-clic sur `index.html` | Déclaration et contact lisibles, message ailleurs |

Une section en panne n'empêche jamais les autres de s'afficher.
