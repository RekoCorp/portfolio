/*
  RÔLE    : vérifier chaque pièce avant son affichage et calculer son empreinte.
  REÇOIT  : la liste brute d'un fichier JSON et les champs attendus.
  PRODUIT : pour chaque pièce : ses valeurs, si elle est complète, son empreinte.
*/

import { calculerEmpreinte } from "./calculer-empreinte.js";

export function preparerPieces(listeBrute, champs) {
  const listeDesCles = ["titre", ...Object.keys(champs)];
  return Promise.all(listeBrute.map((pieceBrute) => preparerUnePiece(pieceBrute, listeDesCles)));
}

async function preparerUnePiece(pieceBrute, listeDesCles) {
  const valeurs = {};
  for (const cle of listeDesCles) {
    valeurs[cle] = lireChamp(pieceBrute, cle);
  }

  // Ce texte exact est résumé par l'empreinte. Changer sa forme changerait tous
  // les sceaux déjà publiés.
  const textePourEmpreinte = listeDesCles.map((cle) => `${cle}: ${valeurs[cle]}`).join("\n");

  return {
    valeurs,
    estComplete: Object.values(valeurs).every((valeur) => !valeur.includes("[À COMPLÉTER")),
    empreinte: await calculerEmpreinte(textePourEmpreinte),
  };
}

// Un champ oublié est signalé sur la page : caché, il passerait inaperçu.
function lireChamp(pieceBrute, cle) {
  const valeur = pieceBrute?.[cle];
  const estUnTexteRempli = typeof valeur === "string" && valeur.trim() !== "";
  return estUnTexteRempli ? valeur : `[À COMPLÉTER : champ « ${cle} » absent ou vide]`;
}
