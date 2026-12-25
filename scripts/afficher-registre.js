/*
  RÔLE    : afficher l'état d'ensemble : le grand sceau, les frises, le bilan.
  REÇOIT  : toutes les pièces préparées, espace par espace.
  PRODUIT : le haut de la page et les bandeaux gravés.
*/

import { calculerEmpreinte } from "./calculer-empreinte.js";
import { graverFrise, graverSceau } from "./graver-motifs.js";

export function afficherBilan(toutesLesPieces) {
  const nombreScellees = toutesLesPieces.filter((piece) => piece.estComplete).length;
  const accord = nombreScellees > 1 ? "pièces scellées" : "pièce scellée";
  document.querySelector("#etat-registre").textContent =
    `${nombreScellees} ${accord} sur ${toutesLesPieces.length}`;

  // La page cesse d'elle-même d'être un spécimen quand plus rien ne manque.
  const estSpecimen = document.querySelector(".a-completer") !== null;
  document.body.classList.toggle("est-specimen", estSpecimen);
  document.querySelector("#avis-specimen").hidden = !estSpecimen;
}

// Le grand sceau réunit toutes les pièces : en modifier une seule le redessine.
export async function graverGrandSceau(zoneDuSceau, toutesLesPieces) {
  const empreinteDuRegistre = await reunirEmpreintes(toutesLesPieces);
  if (!empreinteDuRegistre) {
    return;
  }
  zoneDuSceau.replaceChildren(
    graverSceau(empreinteDuRegistre, { nombreAnneaux: 4, brinsParAnneau: 12 }),
    graverSceau(empreinteDuRegistre, { nombreAnneaux: 3, brinsParAnneau: 8, decalage: 13 }),
  );
}

export async function graverFriseDeSection(nomDeSection, listeDesPieces) {
  const empreinteDeSection = await reunirEmpreintes(listeDesPieces);
  if (empreinteDeSection) {
    document.querySelector(`[data-frise="${nomDeSection}"]`).replaceChildren(graverFrise(empreinteDeSection));
  }
}

function reunirEmpreintes(listeDesPieces) {
  return calculerEmpreinte(listeDesPieces.map((piece) => piece.empreinte).join("\n"));
}
