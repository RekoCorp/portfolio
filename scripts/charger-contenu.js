/*
  RÔLE    : lire un fichier du dossier "contenu".
  REÇOIT  : le nom d'une section, par exemple "preuves".
  PRODUIT : la liste des éléments, ou une erreur dont le message est
            compréhensible par la personne qui a modifié le fichier.
*/

export async function chargerContenu(nomDeSection) {
  const cheminDuFichier = `contenu/${nomDeSection}.json`;
  const texteDuFichier = await lireFichier(cheminDuFichier);
  return convertirEnListe(texteDuFichier, cheminDuFichier);
}

async function lireFichier(cheminDuFichier) {
  let reponse;
  try {
    reponse = await fetch(cheminDuFichier);
  } catch {
    // Le message du navigateur est en anglais et n'indique pas le fichier.
    throw new Error(`Impossible de joindre le serveur pour lire ${cheminDuFichier}.`);
  }

  // fetch ne signale pas lui-même un fichier absent : il faut le vérifier.
  if (!reponse.ok) {
    throw new Error(`Fichier introuvable : ${cheminDuFichier} (code ${reponse.status}).`);
  }
  return reponse.text();
}

function convertirEnListe(texteDuFichier, cheminDuFichier) {
  let contenu;
  try {
    contenu = JSON.parse(texteDuFichier);
  } catch {
    throw new Error(`${cheminDuFichier} est mal écrit : vérifiez les virgules et les guillemets.`);
  }

  if (!Array.isArray(contenu)) {
    throw new Error(`${cheminDuFichier} doit commencer par [ et finir par ].`);
  }
  return contenu;
}
