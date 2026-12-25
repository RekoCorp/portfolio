/*
  RÔLE    : transformer les données en éléments HTML.
  REÇOIT  : une zone de la page, un nom de section et sa liste d'éléments.
  PRODUIT : une carte par élément, ou un message clair.

  SÉCURITÉ : tout texte passe par "textContent". Avec "innerHTML", un contenu
  piégé pourrait exécuter du code chez le visiteur.
*/

// Pour chaque section : la clé du fichier JSON, puis le libellé affiché.
// Les champs apparaissent dans l'ordre écrit ici.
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

export function afficherSection(zoneDeContenu, nomDeSection, listeDesElements) {
  if (listeDesElements.length === 0) {
    afficherMessage(zoneDeContenu, "Aucun contenu pour le moment.");
    return;
  }

  const champs = champsParSection[nomDeSection];
  const listeDesCartes = listeDesElements.map((element) => creerCarte(element, champs));
  zoneDeContenu.replaceChildren(...listeDesCartes);
}

export function afficherMessage(zoneDeContenu, texteDuMessage) {
  const message = creerElement("p", texteDuMessage);
  message.className = "message";
  zoneDeContenu.replaceChildren(message);
}

function creerCarte(element, champs) {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = creerElement("h3", lireChamp(element, "titre"));
  const listeDesChamps = document.createElement("dl");

  for (const [cle, libelle] of Object.entries(champs)) {
    const valeur = lireChamp(element, cle);
    listeDesChamps.append(creerElement("dt", libelle), creerValeur(cle, valeur));
  }

  carte.append(titre, listeDesChamps);
  return carte;
}

// Un champ oublié est signalé sur la page : caché, il passerait inaperçu.
function lireChamp(element, cle) {
  const valeur = element?.[cle];
  const estUnTexteRempli = typeof valeur === "string" && valeur.trim() !== "";
  return estUnTexteRempli ? valeur : `[À COMPLÉTER : champ « ${cle} » absent ou vide]`;
}

function creerValeur(cle, valeur) {
  if (cle !== "lien" || !estUneAdresseWeb(valeur)) {
    return creerElement("dd", valeur);
  }

  const lien = creerElement("a", valeur);
  lien.href = valeur;
  const conteneur = document.createElement("dd");
  conteneur.append(lien);
  return conteneur;
}

// Refuse les adresses du type "javascript:...", qui exécuteraient du code au clic.
function estUneAdresseWeb(texte) {
  return /^https?:\/\//i.test(texte) && URL.canParse(texte);
}

function creerElement(nomDeBalise, texte) {
  const element = document.createElement(nomDeBalise);
  element.textContent = texte;
  return element;
}
