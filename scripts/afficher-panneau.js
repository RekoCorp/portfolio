/*
  RÔLE    : raconter le lieu ouvert dans le panneau de lecture.
  REÇOIT  : un continent, une famille, un croisement, un projet ou une étape.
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

// Deux domaines tirés au hasard, reliés par l'IA : de quoi lancer une idée.
export function raconterCroisement(familles, adresseSuivante) {
  remplir({}, creerHaut(creerElement("h2", {}, "Et si on croisait..."), "#/"),
    ecrireTrio(familles),
    creerElement("p", {}, "Quel problème réel ces domaines pourraient-ils résoudre ensemble, et pour qui ?"),
    creerElement("div", { class: "panneau-actions" },
      creerElement("a", { class: "bouton bouton-principal", href: adresseSuivante }, "Autre croisement")));
}

// L'IA est toujours là : on l'affiche comme le cœur, pas comme un domaine de plus.
function ecrireTrio(familles) {
  return creerElement("p", { class: "trio" },
    creerElement("span", { class: "trio-coeur" }, "IA"),
    ...familles.flatMap((famille) => [
      " × ", creerElement("a", { href: `#/famille/${famille.id}` }, famille.nom)]));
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

  remplir({}, creerHaut(creerElement("h2", {}, projet.nom), "#/"),
    creerElement("p", { class: "question" }, projet.question),
    ecrireTrio(projet.familles),
    creerElement("p", { class: "discret" }, projet.aVenir ? "Projet à venir" : projet.date ?? ""),
    actions, sommaire, ecrireOrchestration(projet), ...raconterEvolution(projet, tousLesProjets));
}

// Qui a décidé, qui a exécuté, avec quoi, et ce que cela change.
export function ecrireOrchestration(projet) {
  const lignes = [
    ["J'ai dirigé", projet.orchestration],
    ["La machine a exécuté", projet.execution],
    ["Avec quoi", projet.outils],
    ["Ce que ça change", projet.effet],
  ].filter(([, texte]) => texte);
  return creerElement("dl", { class: "orchestration" }, ...lignes.map(([titre, texte]) =>
    creerElement("div", {}, creerElement("dt", {}, titre), creerElement("dd", {}, texte))));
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

// La place prise à droite, en bas et en haut de la carte, en pixels.
export function mesurerPanneau() {
  if (panneau.hidden) {
    return { largeur: 0, hauteur: 0, haut: 0 };
  }
  const surLeCote = matchMedia("(min-width: 48rem)").matches;
  if (surLeCote) {
    return { largeur: innerWidth - panneau.offsetLeft, hauteur: 0, haut: 0 };
  }
  document.body.style.setProperty("--hauteur-panneau", `${panneau.offsetHeight}px`);
  const hauteurDesBoutons = 56; // La même en haut et au-dessus du panneau.
  return { largeur: 0, hauteur: panneau.offsetHeight + hauteurDesBoutons, haut: hauteurDesBoutons };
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
