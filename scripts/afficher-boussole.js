/*
  RÔLE    : écrire la page "Ma boussole", ce qui guide les projets.
  REÇOIT  : les sections de contenu/boussole.json.
  PRODUIT : une fenêtre de lecture, séparée de la carte.

  Une section peut avoir un texte, une comparaison (un tableau) et des points.
*/

import { creerElement } from "./creer-element.js";

export function preparerBoussole(sections) {
  document.querySelector("#contenu-boussole").replaceChildren(...sections.map(ecrireSection));
  document.querySelector("#ouvrir-boussole").addEventListener("click", () => {
    document.querySelector("#boussole").showModal();
  });
}

function ecrireSection({ titre, texte, comparaison, points }) {
  const section = creerElement("section", {}, creerElement("h2", {}, titre));
  if (texte) {
    section.append(creerElement("p", {}, texte));
  }
  if (comparaison) {
    section.append(ecrireTableau(comparaison));
  }
  if (points) {
    section.append(creerElement("dl", { class: "points" }, ...points.map((point) =>
      creerElement("div", {}, creerElement("dt", {}, point.nom), creerElement("dd", {}, point.texte)))));
  }
  return section;
}

function ecrireTableau({ colonnes, lignes }) {
  const entete = creerElement("tr", {}, ...colonnes.map((colonne) =>
    // Une case vide n'est pas un titre : un lecteur d'écran l'annoncerait.
    colonne ? creerElement("th", { scope: "col" }, colonne) : creerElement("td")));
  const corps = lignes.map(([nom, ...cases]) => creerElement("tr", {},
    creerElement("th", { scope: "row" }, nom),
    ...cases.map((texte) => creerElement("td", {}, texte))));
  return creerElement("table", {}, creerElement("thead", {}, entete), creerElement("tbody", {}, ...corps));
}
