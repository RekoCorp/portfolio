/*
  RÔLE    : décider où se trouve chaque lieu. Aucune coordonnée à écrire à la main.
  REÇOIT  : les territoires et les projets des fichiers JSON.
  PRODUIT : les mêmes, avec une position (x : est-ouest, z : nord-sud).

  Un projet se place entre les domaines qu'il croise.
*/

const ECART_MINIMAL = 0.55; // Entre deux montagnes, pour que chacune reste lisible.
const ANGLE_OR = 2.4; // En radians : répartit des points autour d'un centre sans les aligner.

export function placerMonde(listeDesTerritoires, listeDesProjets, ecranVertical) {
  const territoires = placerTerritoires(listeDesTerritoires, listeDesProjets, ecranVertical);
  const projets = placerProjets(listeDesProjets, territoires);
  return { territoires: territoires.map((territoire) => placerNom(territoire, projets)), projets };
}

// Les territoires forment un anneau : chacun a deux voisins et un centre commun.
function placerTerritoires(listeDesTerritoires, listeDesProjets, ecranVertical) {
  const nombre = listeDesTerritoires.length;
  // Au-delà de cinq territoires, le monde s'agrandit pour éviter l'entassement.
  const echelle = Math.max(1, nombre / 5);
  const rayonX = (ecranVertical ? 0.66 : 1.3) * echelle;
  const rayonZ = (ecranVertical ? 1.2 : 0.72) * echelle;

  return listeDesTerritoires.map((territoire, rang) => {
    const angle = (rang / nombre) * 2 * Math.PI - Math.PI * 0.7;
    return {
      ...territoire,
      x: rayonX * Math.cos(angle),
      z: rayonZ * Math.sin(angle),
      nombreProjets: listeDesProjets.filter((projet) => projet.territoires.includes(territoire.id)).length,
    };
  });
}

function placerProjets(listeDesProjets, territoires) {
  const projets = listeDesProjets.map((projet, rang) => {
    const domaines = territoires.filter((territoire) => projet.territoires.includes(territoire.id));
    const position = { x: moyenne(domaines, "x"), z: moyenne(domaines, "z") };

    // Seul dans un domaine, il s'écarte du centre pour ne pas cacher son nom.
    if (domaines.length === 1) {
      position.x += 0.36 * Math.cos(rang * ANGLE_OR);
      position.z += 0.36 * Math.sin(rang * ANGLE_OR);
    }

    return {
      ...projet,
      ...position,
      domaines,
      rayon: 0.36,
      // Plus un projet a d'étapes, plus la montagne est haute.
      hauteur: Math.min(0.3 + 0.03 * projet.etapes.length, 0.6),
    };
  });

  ecarterLesProjets(projets);
  return projets;
}

// Le nom d'un territoire s'éloigne de ses montagnes pour rester lisible.
function placerNom(territoire, projets) {
  const siens = projets.filter((projet) => projet.territoires.includes(territoire.id));
  if (siens.length === 0) {
    return { ...territoire, nomX: territoire.x, nomZ: territoire.z };
  }
  const ecartX = territoire.x - moyenne(siens, "x");
  const ecartZ = territoire.z - moyenne(siens, "z");
  const recul = 0.13 / Math.max(Math.hypot(ecartX, ecartZ), 0.13);
  return { ...territoire, nomX: territoire.x + ecartX * recul, nomZ: territoire.z + ecartZ * recul };
}

// Repousse petit à petit les montagnes trop proches l'une de l'autre.
function ecarterLesProjets(projets) {
  for (let essai = 0; essai < 60; essai += 1) {
    projets.forEach((premier, rang) => {
      projets.slice(rang + 1).forEach((second) => {
        // La petite valeur évite une division par zéro au même endroit.
        const ecartX = second.x - premier.x || 0.01 * (rang + 1);
        const ecartZ = second.z - premier.z || 0.013;
        const distance = Math.hypot(ecartX, ecartZ);
        if (distance >= ECART_MINIMAL) {
          return;
        }
        const poussee = (ECART_MINIMAL - distance) / 2 / distance;
        premier.x -= ecartX * poussee;
        premier.z -= ecartZ * poussee;
        second.x += ecartX * poussee;
        second.z += ecartZ * poussee;
      });
    });
  }
}

function moyenne(liste, cle) {
  return liste.reduce((somme, element) => somme + element[cle], 0) / Math.max(liste.length, 1);
}
