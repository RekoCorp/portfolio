/*
  RÔLE    : point d'entrée. Enchaîne les étapes, sans détail technique.
  REÇOIT  : les zones "data-contenu" d'index.html.
  PRODUIT : une page remplie, section par section, puis le bilan d'ensemble.
*/

import { chargerContenu } from "./charger-contenu.js";
import { preparerPieces } from "./preparer-pieces.js";
import { afficherMessage, afficherSection, champsParSection } from "./afficher-sections.js";
import { afficherBilan, graverFriseDeSection, graverGrandSceau } from "./afficher-registre.js";
import { suivreLecture, suivrePointeur } from "./suivre-visiteur.js";

async function remplirZone(zoneDeContenu) {
  const nomDeSection = zoneDeContenu.dataset.contenu;
  try {
    const listeBrute = await chargerContenu(nomDeSection);
    const listeDesPieces = await preparerPieces(listeBrute, champsParSection[nomDeSection]);
    afficherSection(zoneDeContenu, nomDeSection, listeDesPieces);
    await graverFriseDeSection(nomDeSection, listeDesPieces);
    return listeDesPieces;
  } catch (erreur) {
    // Un fichier cassé n'empêche pas les autres espaces de s'afficher.
    afficherMessage(zoneDeContenu, erreur.message);
    return [];
  }
}

async function demarrer() {
  suivreLecture();

  const listeDesZones = [...document.querySelectorAll("[data-contenu]")];
  const toutesLesPieces = (await Promise.all(listeDesZones.map(remplirZone))).flat();

  afficherBilan(toutesLesPieces);

  const zoneDuSceau = document.querySelector("#grand-sceau");
  await graverGrandSceau(zoneDuSceau, toutesLesPieces);
  suivrePointeur(zoneDuSceau);
}

demarrer();
