/*
  RÔLE    : transformer les données en éléments HTML.
  REÇOIT  : une zone de la page, un nom de section et sa liste de pièces.
            Une "pièce" est une preuve, une décision, un échec, etc.
  PRODUIT : une carte par pièce, ou un message clair.

  SÉCURITÉ : tout texte passe par "textContent". Avec "innerHTML", un contenu
  piégé pourrait exécuter du code chez le visiteur.
*/

import { graverSceau } from "./graver-motifs.js";

// Pour chaque section : la clé du fichier JSON, puis le libellé affiché.
// Les champs apparaissent dans l'ordre écrit ici.
// Chaque clé donne aussi une classe CSS : voir styles/espaces.css.
export const champsParSection = {
  preuves: {
    probleme: "Problème réel",
    action: "Action",
    resultat: "Résultat",
    utilisateur: "Utilisateur",
    lien: "Preuve vérifiable",
  },
  decisions: {
    options: "Options",
    choix: "Choix",
    risqueAccepte: "Risque accepté",
    consequence: "Conséquence",
  },
  echecs: {
    erreur: "Erreur",
    cause: "Cause",
    correction: "Correction",
    renforcement: "Ce qui en sort renforcé",
  },
  atelier: {
    partHumaine: "Part de l'humain",
    partIa: "Part de l'IA",
  },
  ancrage: {
    savoirFaire: "Savoir-faire",
    culture: "Culture",
    lieu: "Lieu",
    transmission: "Transmission",
  },
  boussole: {
    jeDefends: "Je défends",
    jeNeDeleguePas: "Je refuse de déléguer",
  },
};

export function afficherSection(zoneDeContenu, nomDeSection, listeDesPieces) {
  if (listeDesPieces.length === 0) {
    afficherMessage(zoneDeContenu, "Aucun contenu pour le moment.");
    return;
  }

  const champs = champsParSection[nomDeSection];
  zoneDeContenu.replaceChildren(...listeDesPieces.map((piece) => creerPiece(piece, champs)));
}

export function afficherMessage(zoneDeContenu, texteDuMessage) {
  const message = creerElement("p", "message", texteDuMessage);
  zoneDeContenu.replaceChildren(message);
}

function creerPiece(piece, champs) {
  const carte = creerElement("article", "piece");

  const entete = creerElement("header", "piece-entete");
  const titre = creerElement("h3");
  titre.append(creerTexte(piece.valeurs.titre));
  entete.append(titre, creerSceau(piece));

  const listeDesChamps = creerElement("dl", "champs");
  for (const [cle, libelle] of Object.entries(champs)) {
    const champ = creerElement("div", `champ-${cle}`);
    const valeur = creerElement("dd");
    valeur.append(cle === "lien" ? creerLien(piece.valeurs[cle]) : creerTexte(piece.valeurs[cle]));
    champ.append(creerElement("dt", "", libelle), valeur);
    listeDesChamps.append(champ);
  }

  carte.append(entete, listeDesChamps);
  if (piece.empreinte) {
    carte.append(creerElement("p", "piece-empreinte", `Empreinte : ${piece.empreinte}`));
  }
  return carte;
}

// Seule une pièce complète mérite un sceau.
function creerSceau(piece) {
  if (!piece.estComplete || !piece.empreinte) {
    const texte = piece.estComplete ? "Sceau indisponible" : "Sceau en attente";
    return creerElement("div", "piece-sceau en-attente", texte);
  }
  const emplacement = creerElement("div", "piece-sceau");
  emplacement.append(graverSceau(piece.empreinte, { nombreAnneaux: 3, brinsParAnneau: 6 }));
  return emplacement;
}

// "[À COMPLÉTER : un nom]" s'affiche "un nom", souligné de pointillés.
function creerTexte(valeur) {
  const indication = valeur.match(/^\[À COMPLÉTER : (.+)\]$/s);
  return indication
    ? creerElement("span", "a-completer", indication[1])
    : document.createTextNode(valeur);
}

function creerLien(valeur) {
  if (!estUneAdresseWeb(valeur)) {
    return creerTexte(valeur);
  }
  const lien = creerElement("a", "", valeur);
  lien.href = valeur;
  return lien;
}

// Refuse les adresses du type "javascript:...", qui exécuteraient du code au clic.
function estUneAdresseWeb(texte) {
  return /^https?:\/\//i.test(texte) && URL.canParse(texte);
}

function creerElement(nomDeBalise, classe = "", texte = "") {
  const element = document.createElement(nomDeBalise);
  if (classe) {
    element.className = classe;
  }
  element.textContent = texte;
  return element;
}
