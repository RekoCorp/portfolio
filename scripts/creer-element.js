/*
  RÔLE    : fabriquer des éléments HTML, partout de la même façon.
  REÇOIT  : une balise, des attributs, puis des textes ou d'autres éléments.
  PRODUIT : un élément prêt à être placé dans la page.

  SÉCURITÉ : "append" insère les textes comme du texte. Un contenu piégé
  s'affiche, il ne s'exécute pas.
*/
export function creerElement(balise, attributs = {}, ...contenus) {
  const element = document.createElement(balise);
  for (const [nom, valeur] of Object.entries(attributs)) {
    element.setAttribute(nom, valeur);
  }
  element.append(...contenus);
  return element;
}

// Refuse les adresses du type "javascript:...", qui exécuteraient du code au clic.
export function estUneAdresseWeb(texte) {
  return /^https?:\/\//i.test(texte ?? "");
}

export const nomsDesTypes = {
  probleme: "Problème",
  erreur: "Erreur",
  decision: "Décision",
  apprentissage: "Ce que j'ai appris",
  resultat: "Résultat",
};
