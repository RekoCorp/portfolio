/*
  RÔLE    : écrire tous les projets et tous les domaines en texte simple.
  REÇOIT  : le monde placé.
  PRODUIT : la fenêtre "Tout lire", utile au clavier, à un lecteur d'écran, ou
            quand l'appareil ne sait pas dessiner la carte.
*/

import { ecrireOrchestration, enPhrase } from "./afficher-panneau.js";
import { creerElement, estUneAdresseWeb, nomsDesTypes } from "./creer-element.js";

const fenetre = document.querySelector("#liste");

export function preparerListe(monde) {
  document.querySelector("#liste-projets").replaceChildren(...monde.projets.map(ecrireProjet));
  document.querySelector("#liste-domaines").replaceChildren(...monde.continents.map(ecrireContinent));
  document.querySelector("#ouvrir-liste").addEventListener("click", ouvrirListe);
}

export function ouvrirListe() {
  fenetre.showModal();
}

function ecrireProjet(projet) {
  const article = creerElement("article", {},
    creerElement("h3", {}, projet.nom),
    creerElement("p", {}, projet.question),
    creerElement("p", {}, enPhrase(["IA", ...projet.familles.map((famille) => famille.nom)])),
    creerElement("ol", {}, ...projet.etapes.map((etape) =>
      creerElement("li", {},
        creerElement("strong", {}, `${nomsDesTypes[etape.type]} : ${etape.titre}`),
        creerElement("br"), etape.texte))),
    ecrireOrchestration(projet));
  if (estUneAdresseWeb(projet.lien)) {
    article.append(creerElement("p", {}, creerElement("a", { href: projet.lien }, "Voir le projet")));
  }
  return article;
}

function ecrireContinent(continent) {
  return creerElement("details", {},
    creerElement("summary", {}, continent.nom),
    creerElement("ul", {}, ...continent.familles.map((famille) =>
      creerElement("li", {}, creerElement("strong", {}, famille.nom), ` : ${famille.domaines.join(", ")}`))));
}
