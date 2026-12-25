/*
  RÔLE    : décider où se trouve chaque lieu. Aucune coordonnée à écrire à la main.
  REÇOIT  : les continents et les projets des fichiers JSON.
  PRODUIT : les mêmes, avec une position (x : est-ouest, z : nord-sud).

  Le premier continent du fichier est au centre : la technologie. Les autres
  l'entourent. L'IA est le cœur : elle est reliée à tout. Un projet se dresse dans sa
  première famille, tourné vers la suivante.
*/

export const ID_DU_COEUR = "ia";
const ANGLE_OR = 2.4; // En radians. Comme les graines d'un tournesol : dense, jamais aligné.
const ESPACE_ENTRE_FAMILLES = 0.35;
const PLACE_PAR_CONTINENT = 2.25;
const ECART_ENTRE_PROJETS = 0.5;
export const TAILLE_DES_PROJETS = 0.8; // Agrandit ou réduit montagnes et sentiers ensemble.

export function placerMonde(listeDesContinents, listeDesProjets, ecranVertical) {
  const continents = placerContinents(listeDesContinents, ecranVertical);
  const familles = continents.flatMap((continent) => continent.familles);
  const projets = placerProjets(listeDesProjets, familles);

  for (const famille of familles) {
    famille.projets = projets.filter((projet) => projet.familles.includes(famille));
    placerNom(famille);
  }
  for (const continent of continents) {
    // Une montagne porte son étiquette vers le nord : le nom descend au sud.
    const porteUnProjet = projets.some((projet) => continent.familles.includes(projet.familles[0]));
    continent.nomZ = continent.z + (porteUnProjet ? 0.38 : 0);
  }

  return {
    continents,
    familles,
    projets,
    coeur: familles.find((famille) => famille.id === ID_DU_COEUR) ?? familles[0],
    limites: {
      demiLargeur: Math.max(...familles.map((famille) => Math.abs(famille.x))) + 0.42,
      demiHauteur: Math.max(...familles.map((famille) => Math.abs(famille.z))) + 0.42,
    },
  };
}

function placerContinents(liste, ecranVertical) {
  const [centre, ...autres] = liste;
  const anneau = repartirSurEllipse(autres.length, ecranVertical);
  return [
    placerFamilles(centre, { x: 0, z: 0 }),
    ...autres.map((continent, rang) => placerFamilles(continent, anneau[rang])),
  ];
}

// L'anneau s'étire dans le sens de l'écran et grandit avec le nombre de continents.
function repartirSurEllipse(nombre, ecranVertical) {
  const petitRayon = 0.285 * nombre;
  const grandRayon = Math.max(0.42 * nombre, petitRayon);
  const rayonX = ecranVertical ? petitRayon : grandRayon;
  const rayonZ = ecranVertical ? grandRayon : petitRayon;
  const point = (angle) => ({ x: rayonX * Math.cos(angle), z: rayonZ * Math.sin(angle) });

  // Des angles égaux entasseraient les continents au bout de l'ellipse : on avance
  // plutôt d'une même distance le long du bord.
  const pas = 720;
  const distances = [0];
  for (let rang = 1; rang <= pas; rang += 1) {
    const avant = point(((rang - 1) / pas) * 2 * Math.PI);
    const apres = point((rang / pas) * 2 * Math.PI);
    distances.push(distances[rang - 1] + Math.hypot(apres.x - avant.x, apres.z - avant.z));
  }
  const tour = distances[pas];
  const agrandissement = Math.max(1, (nombre * PLACE_PAR_CONTINENT) / tour);
  return Array.from({ length: nombre }, (_, rang) => {
    const objectif = ((rang + 0.5) / nombre) * tour;
    const trouve = distances.findIndex((distance) => distance >= objectif);
    const { x, z } = point((trouve / pas) * 2 * Math.PI);
    return { x: x * agrandissement, z: z * agrandissement };
  });
}

function placerFamilles(continent, centre) {
  const positions = continent.familles.map((_, rang) => {
    const rayon = ESPACE_ENTRE_FAMILLES * Math.sqrt(rang + 0.5);
    return { x: rayon * Math.cos(rang * ANGLE_OR), z: rayon * Math.sin(rang * ANGLE_OR) };
  });
  const milieu = { x: moyenne(positions, "x"), z: moyenne(positions, "z") };

  return {
    ...continent,
    ...centre,
    rayon: ESPACE_ENTRE_FAMILLES * Math.sqrt(continent.familles.length) + 0.3,
    familles: continent.familles.map((famille, rang) => ({
      ...famille,
      rang,
      couleur: continent.couleur,
      continent: continent.nom,
      x: centre.x + positions[rang].x - milieu.x,
      z: centre.z + positions[rang].z - milieu.z,
    })),
  };
}

function placerProjets(liste, toutesLesFamilles) {
  const projets = liste.map((projet, rang) => {
    const familles = projet.familles.map((id) => toutesLesFamilles.find((famille) => famille.id === id));
    const [principale, voisine] = familles;
    const direction = voisine
      ? Math.atan2(voisine.z - principale.z, voisine.x - principale.x)
      : rang * ANGLE_OR;
    return {
      ...projet,
      familles,
      x: principale.x + 0.16 * Math.cos(direction),
      z: principale.z + 0.16 * Math.sin(direction),
      rayon: 0.36 * TAILLE_DES_PROJETS,
      // Plus un projet a d'étapes, plus la montagne est haute.
      hauteur: Math.min(0.3 + 0.03 * projet.etapes.length, 0.6) * TAILLE_DES_PROJETS,
    };
  });

  ecarterLesProjets(projets);
  return projets;
}

// Le nom d'une famille s'éloigne de sa montagne pour rester lisible.
function placerNom(famille) {
  const montagne = famille.projets.find((projet) => projet.familles[0] === famille);
  const ecartX = montagne ? famille.x - montagne.x : 0;
  const ecartZ = montagne ? famille.z - montagne.z : 0;
  const distance = Math.hypot(ecartX, ecartZ);
  const recul = distance > 0 ? 0.12 / distance : 0;
  famille.nomX = famille.x + ecartX * recul;
  famille.nomZ = famille.z + ecartZ * recul;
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
        if (distance >= ECART_ENTRE_PROJETS) {
          return;
        }
        const poussee = (ECART_ENTRE_PROJETS - distance) / 2 / distance;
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
