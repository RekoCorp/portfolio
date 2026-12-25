/*
  RÔLE    : raconter le lieu ouvert dans le panneau de lecture.
  REÇOIT  : un continent, une famille, un projet ou une étape.
  PRODUIT : le contenu du panneau et la place qu'il occupe à l'écran.

  Le panneau reste court : l'essentiel, rien de plus.
*/

import { creerElement, estUneAdresseWeb, nomsDesTypes } from "./creer-element.js";

const panneau = document.querySelector("#panneau");

export function fermerPanneau() {
  panneau.hidden = true;
}

export function raconterContinent(continent) {
  remplir({}, creerHaut(creerElement("h2", {}, continent.nom), "#/"),
    creerElement("div", { class: "panneau-actions" }, ...continent.familles.map((famille) =>
      creerElement("a", { class: "bouton", href: `#/famille/${famille.id}` }, famille.nom))));
}

export function raconterFamille(famille, continent) {
  remplir({}, creerHaut(creerElement("h2", {}, famille.nom), `#/continent/${continent.id}`),
    creerElement("p", {}, enPhrase(famille.domaines)),
    famille.projets.length === 0
      ? creerElement("p", { class: "discret" }, "Aucun projet ici pour l'instant.")
      : creerElement("div", { class: "panneau-actions" }, ...famille.projets.map((projet) =>
        creerElement("a", { class: "bouton bouton-principal", href: `#/projet/${projet.id}` }, projet.nom))));
}

export function raconterProjet(projet, tousLesProjets) {
  const actions = creerElement("div", { class: "panneau-actions" },
    creerElement("a", { class: "bouton bouton-principal", href: `#/projet/${projet.id}/1` }, "Suivre le sentier"));
  if (estUneAdresseWeb(projet.lien)) {
    actions.append(creerElement("a", { class: "bouton", href: projet.lien }, "Voir le projet"));
  }

  const sommaire = creerElement("ol", { class: "sommaire" }, ...projet.etapes.map((etape, rang) =>
    creerElement("li", { "data-type": etape.type },
      creerElement("a", { href: `#/projet/${projet.id}/${rang + 1}` },
        creerElement("span", { class: "etape-numero", "aria-hidden": "true" }, String(rang + 1)),
        etape.titre))));

  const familles = enPhrase(projet.familles.map((famille) => famille.nom));
  remplir({}, creerHaut(creerElement("h2", {}, projet.nom), "#/"),
    creerElement("p", {}, projet.resume),
    creerElement("p", { class: "discret" }, projet.date ? `${projet.date}. ${familles}` : familles),
    actions, sommaire, ...raconterEvolution(projet, tousLesProjets));
}

// D'où vient ce projet, et ce qu'il a fait naître.
function raconterEvolution(projet, tousLesProjets) {
  const phrases = [];
  const versProjet = (id) => {
    const cible = tousLesProjets.find((autre) => autre.id === id);
    return creerElement("a", { href: `#/projet/${id}` }, cible.nom);
  };
  for (const { projet: id, apport } of projet.vientDe ?? []) {
    phrases.push(creerElement("p", {}, "Vient de ", versProjet(id), `. ${apport ?? ""}`));
  }
  for (const suite of tousLesProjets) {
    if (suite.vientDe?.some((origine) => origine.projet === projet.id)) {
      phrases.push(creerElement("p", {}, "A mené à ", versProjet(suite.id), "."));
    }
  }
  return phrases;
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
    creerElement("p", { class: "etape-type" }, `${nomsDesTypes[etape.type]}, ${numero} sur ${projet.etapes.length}`),
    creerElement("h2", {}, etape.titre));

  remplir({ "data-type": etape.type }, creerHaut(titre, `#/projet/${projet.id}`),
    creerElement("p", {}, etape.texte), actions);
}

export function mesurerPanneau() {
  if (panneau.hidden) {
    return { largeur: 0, hauteur: 0 };
  }
  const surLeCote = matchMedia("(min-width: 48rem)").matches;
  return surLeCote
    ? { largeur: innerWidth - panneau.offsetLeft, hauteur: 0 }
    : { largeur: 0, hauteur: panneau.offsetHeight };
}

// ["web", "tests"] devient "Web, tests."
export function enPhrase(liste) {
  const texte = liste.join(", ");
  return `${texte.charAt(0).toUpperCase()}${texte.slice(1)}.`;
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
