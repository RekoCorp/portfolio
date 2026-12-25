# Guide de modification

Après chaque changement, rechargez la page et regardez le résultat.

## Avant d'ajouter un projet

1. **Libre :** dépend-on moins d'un abonnement, d'une plateforme ou d'un expert ?
2. **Simple :** la personne gagne-t-elle du temps sans devenir technicienne ?
3. **Utile :** quelqu'un d'autre que moi s'en sert-il vraiment ?
4. **Formateur :** est-ce que j'y apprends quelque chose de nouveau ?

## Ajouter un projet

Dans `contenu/projets.json`, ajoutez ce bloc avant le `]` final. Mettez une
virgule **entre** les projets, jamais après le dernier.

```json
{
  "id": "mon-projet",
  "nom": "Nom court",
  "resume": "Une phrase qui dit à quoi sert le projet.",
  "territoires": ["numerique", "habitat"],
  "lien": "https://...",
  "partHumaine": "Ce que j'ai décidé, vérifié ou fabriqué.",
  "partIa": "Ce que l'IA a produit.",
  "etapes": [
    { "type": "probleme", "titre": "...", "texte": "..." },
    { "type": "erreur", "titre": "...", "texte": "..." },
    { "type": "apprentissage", "titre": "...", "texte": "..." },
    { "type": "resultat", "titre": "...", "texte": "..." }
  ]
}
```

- `id` : sans espace ni accent. Il apparaît dans l'adresse de la page.
- `nom` : deux ou trois mots, car il s'affiche sur la montagne.
- `territoires` : un ou plusieurs `id` de `territoires.json`.
- `lien`, `partHumaine`, `partIa` : facultatifs.
- `type` : `probleme`, `erreur`, `decision`, `apprentissage` ou `resultat`.
- Entre cinq et neuf étapes : assez pour raconter, assez peu pour être lu.

Pour écrire un guillemet dans un texte, utilisez `« »` ou `\"`.

## Retirer un projet

Supprimez son bloc `{ ... }` et la virgule en trop.

## Ajouter ou changer un territoire

Dans `contenu/territoires.json`. La couleur s'écrit `#6f9fd8` : un `#` et six
caractères. Deux territoires voisins dans le fichier sont voisins sur la carte.

## Changer le nom, la phrase d'accueil ou le contact

Dans `index.html`. Le nom y figure dans `<title>` et dans `class="nom"`.

## Être visible dans les moteurs de recherche

Dans `index.html`, supprimez la ligne `<meta name="robots" content="noindex">`.

## Enregistrer avec Git

```
git add contenu/projets.json
git commit -m "Ajoute le projet : nom"
git push
```
