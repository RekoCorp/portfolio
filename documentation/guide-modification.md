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
  "date": "Janvier 2027",
  "familles": ["infrastructure", "electricite"],
  "lien": "https://...",
  "vientDe": [{ "projet": "portfolio", "apport": "Ce que j'en ai réutilisé." }],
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
- `familles` : des `id` de `domaines.json`. La montagne se dresse dans la première.
- `vientDe` : le projet qui a mené à celui-ci. Dessine la flèche rouge.
- `date`, `lien`, `vientDe` : facultatifs.
- `type` : `probleme`, `erreur`, `decision`, `apprentissage` ou `resultat`.
- Entre cinq et neuf étapes : assez pour raconter, assez peu pour être lu.

Pour écrire un guillemet dans un texte, utilisez `« »` ou `\"`.

## Retirer un projet

Supprimez son bloc `{ ... }` et la virgule en trop.

## Ajouter ou changer un domaine

Dans `contenu/domaines.json`, une ligne correspond à une famille :

```json
{"id": "bois", "nom": "Bois", "domaines": ["menuiserie", "lutherie"]},
```

- Un nouveau domaine : ajoutez-le dans la liste `domaines` (quatre à six par
  famille, sinon les noms se chevauchent).
- Une nouvelle famille : copiez une ligne et donnez-lui un `id` unique.
- Le **premier continent du fichier est au centre**. Les autres l'entourent, dans
  l'ordre du fichier.
- La couleur s'écrit `#6f9fd8` : un `#` et six caractères.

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
