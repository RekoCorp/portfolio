/*
  RÔLE    : repérer les oublis dans les fichiers JSON avant de dessiner.
  REÇOIT  : les territoires et les projets bruts.
  PRODUIT : des projets utilisables, et la liste des problèmes en français.
*/

import { nomsDesTypes } from "./creer-element.js";

export function verifierContenu(territoires, projetsBruts) {
  const problemes = [];
  const identifiants = territoires.map((territoire) => territoire.id);

  for (const { nom, couleur } of territoires) {
    if (!/^#[0-9a-f]{6}$/i.test(couleur)) {
      problemes.push(`Territoire « ${nom} » : la couleur doit ressembler à #6f9fd8.`);
    }
  }

  const projets = projetsBruts.map((projet, rang) => {
    const nom = projet.nom ?? `numéro ${rang + 1}`;
    const signaler = (texte) => problemes.push(`Projet « ${nom} » : ${texte}`);

    for (const cle of ["id", "nom", "resume"]) {
      if (!projet[cle]) {
        signaler(`il manque « ${cle} ».`);
      }
    }
    const domaines = (projet.territoires ?? []).filter((identifiant) => identifiants.includes(identifiant));
    if (domaines.length === 0 || domaines.length < projet.territoires.length) {
      signaler(`« territoires » doit citer des « id » de territoires.json.`);
    }
    const etapes = projet.etapes ?? [];
    for (const etape of etapes) {
      if (!nomsDesTypes[etape.type]) {
        signaler(`type d'étape inconnu « ${etape.type} ».`);
      }
      if (!etape.titre || !etape.texte) {
        signaler("une étape n'a pas de « titre » ou de « texte ».");
      }
    }
    return {
      ...projet,
      nom,
      id: projet.id ?? `projet-${rang + 1}`,
      resume: projet.resume ?? "",
      territoires: domaines,
      etapes: etapes.map((etape) => ({ ...etape, titre: etape.titre ?? "", texte: etape.texte ?? "" })),
    };
  });

  return { projets, problemes };
}
