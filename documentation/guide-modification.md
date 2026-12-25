# Guide de modification

Après chaque changement, rechargez la page et regardez le résultat.

## Ajouter une preuve

Ouvrez `contenu/preuves.json`. Copiez un bloc `{ ... }` et collez-le à la suite,
avec une virgule **entre** les blocs, jamais après le dernier :

```json
[
  { "titre": "Premier projet", "probleme": "..." },
  { "titre": "Deuxième projet", "probleme": "..." }
]
```

Gardez toutes les clés du modèle. Le geste est le même pour les autres espaces.

- Pour écrire un guillemet dans un texte, utilisez `«  »` ou `\"`.
- Le lien devient cliquable s'il commence par `https://` ou `http://`.
- JSON n'accepte pas les commentaires : les explications sont dans ce guide.

## Changer la déclaration, le nom ou le contact

Dans `index.html`, cherchez `À COMPLÉTER`. Le nom et la déclaration y figurent
**deux fois** : dans la page visible et dans les données pour les machines
(`application/ld+json`, en haut). Gardez les deux identiques.

## Changer une couleur

Modifiez la valeur dans `styles/variables.css`. Vérifiez que le texte reste
facile à lire sur son fond.

## Ajouter un champ à une carte

1. Ajoutez la clé et son libellé dans `champsParSection`
   (`scripts/afficher-sections.js`).
2. Ajoutez la même clé dans chaque élément du fichier JSON.

## Ajouter un espace

1. Créez `contenu/nom.json`.
2. Ajoutez `nom` à `champsParSection`.
3. Dans `index.html`, copiez une section et remplacez son `id`, son titre et
   son `data-contenu`. Ajoutez le lien dans le menu.

## Enregistrer avec Git

```
git add contenu/preuves.json
git commit -m "Ajoute la preuve : nom du projet"
git push
```
