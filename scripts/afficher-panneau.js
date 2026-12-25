/*
  RÔLE    : raconter le lieu ouvert dans le panneau de lecture.
  REÇOIT  : un territoire, un projet ou une étape. null ferme le panneau.
  PRODUIT : le contenu du panneau et la place qu'il occupe à l'écran.
*/

import { creerElement, estUneAdresseWeb, nomsDesTypes } from "./creer-element.js";

const panneau = document.querySelector("#panneau");

export function fermerPanneau() {
  panneau.hidden = true;
}

export function raconterTerritoire(territoire, projets) {
  const siens = projets.filter((projet) => projet.territoires.includes(territoire.id));
  remplir({}, creerHaut(creerElement("h2", {}, territoire.nom), "#/"),
    creerElement("p", {}, territoire.description),
    siens.length === 0
      ? creerElement("p", {}, "Aucun projet ici pour l'instant.")
      : creerElement("div", { class: "panneau-actions" }, ...siens.map((projet) =>
        creerElement("a", { class: "bouton bouton-principal", href: `#/projet/${projet.id}` }, projet.nom))));
}

export function raconterProjet(projet) {
  const actions = creerElement("div", { class: "panneau-actions" });
  if (projet.etapes.length > 0) {
    actions.append(creerElement("a", { class: "bouton bouton-principal", href: `#/projet/${projet.id}/1` }, "Commencer l'ascension"));
  }
  if (estUneAdresseWeb(projet.lien)) {
    actions.append(creerElement("a", { class: "bouton", href: projet.lien }, "Voir le projet"));
  }

  const sommaire = creerElement("ol", { class: "sommaire" }, ...projet.etapes.map((etape, rang) =>
    creerElement("li", { "data-type": etape.type },
      creerElement("a", { href: `#/projet/${projet.id}/${rang + 1}` },
        creerElement("span", { class: "etape-numero", "aria-hidden": "true" }, String(rang + 1)),
        etape.titre))));

  const parts = creerElement("dl", { class: "parts" });
  for (const [titre, texte] of [["Part humaine", projet.partHumaine], ["Part de l'IA", projet.partIa]]) {
    if (texte) {
      parts.append(creerElement("div", {}, creerElement("dt", {}, titre), creerElement("dd", {}, texte)));
    }
  }

  remplir({}, creerHaut(creerElement("h2", {}, projet.nom), "#/"),
    creerElement("p", {}, projet.resume),
    creerElement("p", {}, `Au croisement de : ${projet.domaines.map((domaine) => domaine.nom).join(", ")}.`),
    actions, sommaire, parts);
}

// numero : 1 pour la première étape.
export function raconterEtape(projet, numero) {
  const etape = projet.etapes[numero - 1];
  const adresse = (cible) => `#/projet/${projet.id}/${cible}`;
  const actions = creerElement("div", { class: "panneau-actions" });

  if (numero > 1) {
    actions.append(creerElement("a", { class: "bouton", href: adresse(numero - 1) }, "Précédent"));
  }
  actions.append(numero < projet.etapes.length
    ? creerElement("a", { class: "bouton bouton-principal", href: adresse(numero + 1) }, "Suivant")
    : creerElement("a", { class: "bouton bouton-principal", href: "#/" }, "Revoir le monde"));

  const titre = creerElement("div", {},
    creerElement("p", { class: "etape-type" },
      `${nomsDesTypes[etape.type] ?? "Étape"}, ${numero} sur ${projet.etapes.length}`),
    creerElement("h2", {}, etape.titre));

  remplir({ "data-type": etape.type }, creerHaut(titre, `#/projet/${projet.id}`),
    creerElement("p", {}, etape.texte), actions);
}

// offsetWidth et offsetHeight comptent aussi la marge jusqu'au bord de l'écran.
export function mesurerPanneau() {
  if (panneau.hidden) {
    return { largeur: 0, hauteur: 0 };
  }
  const surLeCote = matchMedia("(min-width: 48rem)").matches;
  return surLeCote
    ? { largeur: innerWidth - panneau.offsetLeft, hauteur: 0 }
    : { largeur: 0, hauteur: panneau.offsetHeight };
}

function creerHaut(titre, adresseDeRetour) {
  return creerElement("div", { class: "panneau-haut" }, titre,
    creerElement("a", { class: "bouton", href: adresseDeRetour }, "Fermer"));
}

function remplir({ "data-type": type = "" }, ...contenus) {
  panneau.dataset.type = type;
  panneau.replaceChildren(...contenus);
  panneau.hidden = false;
  panneau.scrollTop = 0;
}
