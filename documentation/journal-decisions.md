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

## 5. Un papier de sécurité comme langage visuel

- **Raison :** quand tout peut être généré, la valeur est dans ce qui se vérifie.
  Les gravures ne décorent pas : elles sont calculées depuis les textes.
- **Prix accepté :** un sceau montre une modification, pas la vérité du texte.
- **À revoir si :** une signature numérique personnelle devient nécessaire pour
  prouver l'auteur.

## 6. Une version vide assumée comme « Spécimen »

- **Raison :** ne rien inventer, tout en montrant le résultat final.
- **Prix accepté :** la page demande aux moteurs de recherche de l'ignorer
  (`noindex`) jusqu'à ce qu'elle soit remplie.

## 7. Menu en bas de l'écran sur téléphone

- **Raison :** il reste sous le pouce et montre toujours l'espace lu.
- **Prix accepté :** les huit liens ne tiennent pas tous : la barre défile.

## 8. Publication depuis `main` avec GitHub Pages

- **Raison :** gratuit, sans serveur à entretenir.
- **Prix accepté :** dépendance à GitHub. Les fichiers restent natifs, donc
  déplaçables chez n'importe quel hébergeur.

## 9. Un monde à explorer remplace la page qui défile

- **Raison :** la première version était classique et peu parlante. Une carte
  montre d'un coup d'oeil les domaines, leurs croisements et ce qui reste à explorer.
- **Remplace :** les décisions 3 (en partie), 5, 6 et 7. Les sceaux, la lumière
  UV et les sept espaces ont disparu. L'historique Git les conserve.
- **Prix accepté :** le code du relief est plus difficile à lire que le reste.
  Il est isolé dans `dessiner-relief.js` et `calculer-relief.js`.

## 10. WebGL sans bibliothèque

- **Raison :** aucune dépendance à mettre à jour, page légère.
- **Prix accepté :** un appareil sans WebGL2 voit la liste en texte.
- **À revoir si :** la carte doit accueillir des objets 3D complexes.

## 11. Aucune coordonnée écrite à la main

- **Raison :** ajouter un projet ne demande que du texte.
- **Prix accepté :** ajouter un projet peut déplacer un peu ses voisins.
- **À revoir si :** la carte dépasse une quinzaine de projets. Les noms seront
  alors trop serrés sur téléphone.

## 12. Une intention en accueil, six territoires

- **Raison :** le but (rendre les gens plus libres au quotidien) relie des
  domaines très différents mieux qu'une liste de compétences.
- **Prix accepté :** la phrase est une promesse. Elle doit être prouvée par des
  projets qui servent à d'autres personnes.
- **À revoir si :** après quelques projets, un territoire reste toujours vide.

## 13. Tous les domaines, la technologie au centre

- **Raison :** ne pas se limiter d'avance. Un domaine vide n'est pas un défaut,
  c'est un endroit où aller. La technologie est au centre car elle touche tout.
- **Remplace :** les six territoires de la décision 12. La phrase d'accueil reste.
- **Prix accepté :** aucune liste n'est complète, et les deux projets paraissent
  petits dans un si grand monde.

## 14. Un découpage qui dépend du zoom

- **Raison :** près de cinq cents noms affichés ensemble seraient illisibles.
- **Prix accepté :** les domaines les plus fins ne se voient que de près. Le
  bouton « Tout lire » en donne la liste complète.

## 15. Des projets reliés entre eux

- **Raison :** montrer une évolution, pas une collection.
- **Prix accepté :** le lien `vientDe` doit être vrai et expliqué par `apport`.

## 16. L'IA au cœur, pas comme un domaine

- **Raison :** elle relie les autres domaines. Un projet la croise avec un domaine
  (duo) ou deux (trio).
- **Remplace :** la décision 13 sur ce point : le centre est l'IA, entourée des
  autres technologies.

## 17. Montrer qui dirige et qui exécute

- **Raison :** la valeur humaine est dans le choix, le jugement et la
  responsabilité. Chaque projet dit donc ce que j'ai dirigé et ce que la machine
  a exécuté.
- **Prix accepté :** ces phrases doivent rester vraies et précises.

## 18. La vision séparée de la carte

- **Raison :** la carte montre des faits, « Ma boussole » explique le sens. Les
  mélanger alourdirait les deux.

## 19. Le bouton « Croiser »

- **Raison :** relier des idées éloignées est un entraînement. Le hasard propose,
  l'humain juge si un vrai problème s'y cache.

## Modèle

```
## N. Titre
- **Raison :**
- **Prix accepté :**
- **À revoir si :**
```
