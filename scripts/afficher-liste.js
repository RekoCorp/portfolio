/*
  RÔLE    : écrire tous les projets en texte simple.
  REÇOIT  : la liste des projets placés.
  PRODUIT : la fenêtre "Tout lire", utile au clavier, à un lecteur d'écran, ou
            quand l'appareil ne sait pas dessiner la carte.
*/

import { creerElement, estUneAdresseWeb, nomsDesTypes } from "./creer-element.js";

const fenetre = document.querySelector("#liste");

export function preparerListe(projets) {
  document.querySelector("#contenu-liste").replaceChildren(...projets.map(ecrireProjet));
  document.querySelector("#ouvrir-liste").addEventListener("click", ouvrirListe);
}

export function ouvrirListe() {
  fenetre.showModal();
}

function ecrireProjet(projet) {
  const article = creerElement("article", {},
    creerElement("h3", {}, projet.nom),
    creerElement("p", {}, projet.resume),
    creerElement("p", {}, `Domaines : ${projet.domaines.map((domaine) => domaine.nom).join(", ")}.`),
    creerElement("ol", {}, ...projet.etapes.map((etape) =>
      creerElement("li", {},
        creerElement("strong", {}, `${nomsDesTypes[etape.type] ?? "Étape"} : ${etape.titre}`),
        creerElement("br"), etape.texte))));
  if (estUneAdresseWeb(projet.lien)) {
    article.append(creerElement("p", {}, creerElement("a", { href: projet.lien }, "Voir le projet")));
  }
  return article;
}
