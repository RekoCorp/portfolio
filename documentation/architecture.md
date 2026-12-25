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
scripts/preparer-pieces.js    repère ce qui manque, calcule l'empreinte
   ↓
scripts/afficher-sections.js  crée une carte et son sceau par pièce
   ↓
scripts/afficher-registre.js  dessine le grand sceau, les frises et le bilan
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
| `styles/composants.css` | En-tête, menu, sceaux, cartes, messages |
| `styles/espaces.css` | Mise en page propre à chaque espace |
| `scripts/principal.js` | Point d'entrée |
| `scripts/charger-contenu.js` | Lecture et vérification des fichiers JSON |
| `scripts/preparer-pieces.js` | Champs manquants, empreinte de chaque pièce |
| `scripts/calculer-empreinte.js` | Calcul SHA-256 |
| `scripts/afficher-sections.js` | Création des cartes et liste des champs |
| `scripts/afficher-registre.js` | Grand sceau, frises, nombre de pièces scellées |
| `scripts/graver-motifs.js` | Mathématiques des dessins |
| `scripts/changer-lumiere.js` | Passage du jour à l'UV |
| `scripts/suivre-visiteur.js` | Menu actif, sceau qui suit la souris |
| `medias/` | Images, documents, police Archivo et sa licence |
| `.nojekyll` | Demande à GitHub de publier les fichiers tels quels |
| `.github/workflows/publier.yml` | Publication automatique à chaque changement de `main` |

## Les sceaux

1. Le texte exact d'une pièce est résumé en une empreinte de 64 caractères.
2. Les nombres de cette empreinte règlent le dessin : pétales, ondulations, angle.
3. Le même texte redonne toujours le même sceau. Une virgule changée en donne un autre.

Un sceau **révèle une modification**. Il ne prouve ni que le texte est vrai, ni qui
l'a écrit. L'historique Git, lui, garde la date de chaque changement.

Une pièce qui contient `[À COMPLÉTER` n'est pas scellée. Tant qu'il reste un champ
à compléter, la page porte la mention « Spécimen ».

## Quand quelque chose casse

| Situation | Ce que montre la page |
|---|---|
| Fichier JSON absent | « Fichier introuvable », avec son nom |
| Virgule ou guillemet oublié | « mal écrit », avec le nom du fichier |
| Champ oublié ou vide | `[À COMPLÉTER : champ ... absent ou vide]` |
| JavaScript inactif, ou double-clic sur `index.html` | Déclaration et contact lisibles, lien vers les données ailleurs |
| Navigateur sans calcul d'empreinte | Contenu affiché, sans gravure |

Une section en panne n'empêche jamais les autres de s'afficher.
