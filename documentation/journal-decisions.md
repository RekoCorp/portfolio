# Journal des décisions techniques

Une entrée par choix important. On n'efface pas une ancienne décision : on en
ajoute une nouvelle qui la remplace.

## 1. HTML, CSS et JavaScript natifs

- **Raison :** rien à mettre à jour, et chaque ligne peut être comprise.
- **Prix accepté :** certaines répétitions, comme le message d'attente dans `index.html`.
- **À revoir si :** le site compte plusieurs pages qui partagent le même menu.

## 2. Contenus dans des fichiers JSON

- **Raison :** ajouter une preuve ne demande pas de toucher au code.
- **Prix accepté :** il faut un serveur local, et JavaScript, pour les afficher.
- **À revoir si :** des lecteurs importants, humains ou machines, ne voient pas
  les preuves. Il faudra alors générer le HTML à l'avance.

## 3. Déclaration et contact écrits en HTML

- **Raison :** l'essentiel reste lisible sans JavaScript.
- **Prix accepté :** le nom et la déclaration sont écrits deux fois, pour les
  humains et pour les machines.

## 4. Aucune ressource extérieure

- **Raison :** aucun traceur et aucune dépendance à un tiers. La règle
  `Content-Security-Policy` d'`index.html` l'impose.
- **Prix accepté :** ajouter une vidéo ou une police externe demandera de
  modifier cette règle volontairement.

## Modèle

```
## N. Titre
- **Raison :**
- **Prix accepté :**
- **À revoir si :**
```
