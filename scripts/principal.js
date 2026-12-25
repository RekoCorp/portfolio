/*
  RÔLE    : point d'entrée. Relie le chargement à l'affichage.
  REÇOIT  : les zones "data-contenu" d'index.html.
  PRODUIT : une page remplie, section par section.
*/

import { chargerContenu } from "./charger-contenu.js";
import { afficherMessage, afficherSection } from "./afficher-sections.js";

async function remplirZone(zoneDeContenu) {
  const nomDeSection = zoneDeContenu.dataset.contenu;
  try {
    const listeDesElements = await chargerContenu(nomDeSection);
    afficherSection(zoneDeContenu, nomDeSection, listeDesElements);
  } catch (erreur) {
    afficherMessage(zoneDeContenu, erreur.message);
  }
}

// Chaque zone est indépendante : un fichier cassé n'empêche pas les autres
// de s'afficher.
document.querySelectorAll("[data-contenu]").forEach(remplirZone);
