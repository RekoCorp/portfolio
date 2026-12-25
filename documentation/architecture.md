# Architecture

## L'idée

- **Ce que je dis** : `contenu/`
- **À quoi cela ressemble** : `styles/`
- **Comment cela fonctionne** : `scripts/`

## Trajet des données

```
contenu/projets.json + contenu/territoires.json
   ↓
scripts/charger-contenu.js     lit les fichiers
   ↓
scripts/verifier-contenu.js    signale les oublis en français
   ↓
scripts/placer-monde.js        choisit la place de chaque lieu
   ↓
scripts/calculer-relief.js     donne l'altitude de chaque point
   ↓
scripts/dessiner-relief.js     dessine le relief (carte graphique)
scripts/afficher-reperes.js    pose les noms, les étapes et le sentier
scripts/afficher-panneau.js    raconte le lieu ouvert
```

`scripts/principal.js` enchaîne ces étapes. Ensuite, **l'adresse de la page
décide de ce qui est ouvert** : `#/projet/portfolio/3` montre la troisième étape
du projet « portfolio ». Le bouton « retour » fonctionne donc, et chaque lieu a
son lien à partager.

## Rôle de chaque fichier

| Fichier | Rôle |
|---|---|
| `index.html` | Squelette, nom, phrase d'accueil, contact |
| `contenu/projets.json` | Les projets et leurs étapes |
| `contenu/territoires.json` | Les domaines et leurs couleurs |
| `styles/variables.css` | Valeurs réglables de l'interface |
| `styles/base.css` | Règles générales, boutons |
| `styles/carte.css` | En-tête, repères, sentier, zoom |
| `styles/panneau.css` | Panneau de lecture, liste, messages |
| `scripts/principal.js` | Point d'entrée, adresse de la page |
| `scripts/charger-contenu.js` | Lecture des fichiers JSON |
| `scripts/verifier-contenu.js` | Recherche des oublis |
| `scripts/placer-monde.js` | Position des territoires et des montagnes |
| `scripts/calculer-relief.js` | Altitude, côtes et montagnes |
| `scripts/dessiner-relief.js` | Dessin WebGL : couleurs, ombres, courbes de niveau |
| `scripts/camera.js` | Point de vue, zoom, vols |
| `scripts/suivre-gestes.js` | Doigts, souris, molette |
| `scripts/afficher-reperes.js` | Noms, étapes, sentier |
| `scripts/afficher-panneau.js` | Texte du lieu ouvert |
| `scripts/afficher-liste.js` | Version texte, bouton « Tout lire » |
| `scripts/creer-element.js` | Fabrication sûre des éléments HTML |
| `medias/polices/` | Police Archivo et sa licence |
| `.nojekyll` | Demande à GitHub de publier les fichiers tels quels |
| `.github/workflows/publier.yml` | Publication automatique de `main` |

## Ce que la carte veut dire

| Sur la carte | Sens |
|---|---|
| Territoire coloré | Un domaine où il y a au moins un projet |
| Territoire pâle, « à explorer » | Un domaine sans projet |
| Montagne entre deux territoires | Un projet qui croise ces domaines |
| Hauteur de la montagne | Nombre d'étapes racontées |
| Sentier rouge | L'histoire du projet, du problème au résultat |

## Quand quelque chose casse

| Situation | Ce que montre la page |
|---|---|
| Fichier JSON absent ou mal écrit | Un message avec le nom du fichier |
| Champ oublié, type inconnu | Un message avec le nom du projet |
| Appareil sans WebGL2 | La liste complète des projets, en texte |
| JavaScript inactif | Un lien vers les données brutes |
