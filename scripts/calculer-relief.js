/*
  RÔLE    : calculer l'altitude du monde en tout point.
  REÇOIT  : les familles et les projets déjà placés.
  PRODUIT : une fonction altitude(x, z). Zéro = niveau de la mer.
*/

const FOND_MARIN = -0.13;

export function creerAltitude({ familles, projets }) {
  return function altitude(x, z) {
    // Déplacer légèrement le point rend les côtes irrégulières, donc naturelles.
    const xTordu = x + 0.16 * (bruitDetaille(x * 2.1 + 7, z * 2.1) - 0.5);
    const zTordu = z + 0.16 * (bruitDetaille(x * 2.1, z * 2.1 + 19) - 0.5);

    let sol = 0;
    for (const famille of familles) {
      sol += 0.24 * colline(xTordu, zTordu, famille, 0.4);
    }
    // Un socle sous chaque projet : aucune montagne ne sort seule de l'eau.
    for (const projet of projets) {
      sol += 0.2 * colline(xTordu, zTordu, projet, 0.36);
    }

    // Plafond : là où des familles se touchent, on veut une plaine.
    let hauteur = FOND_MARIN + Math.min(sol, 0.25) + 0.1 * (bruitDetaille(x * 3.4, z * 3.4) - 0.5);

    for (const projet of projets) {
      const pente = colline(x, z, projet, projet.rayon * 0.62);
      // Replié sur lui-même, le bruit dessine des arêtes de montagne.
      const aretes = 1 - Math.abs(2 * bruitDetaille(x * 6 + 3, z * 6 + 11) - 1);
      hauteur += projet.hauteur * pente * (0.72 + 0.4 * aretes);
    }
    return hauteur;
  };
}

// Vaut 1 au centre, puis descend en douceur vers 0.
function colline(x, z, centre, rayon) {
  const distanceAuCarre = (x - centre.x) ** 2 + (z - centre.z) ** 2;
  const eloignement = distanceAuCarre / (rayon * rayon);
  // Très loin, l'effet est nul : éviter ce calcul accélère beaucoup l'ouverture.
  return eloignement > 9 ? 0 : Math.exp(-eloignement);
}

// Superpose de grandes formes et des détails de plus en plus fins.
function bruitDetaille(x, z) {
  return 0.55 * bruit(x, z) + 0.28 * bruit(x * 2.1, z * 2.1) + 0.17 * bruit(x * 4.3, z * 4.3);
}

// Hasard lissé, toujours identique au même endroit : le monde ne change pas
// d'une visite à l'autre.
function bruit(x, z) {
  const colonne = Math.floor(x);
  const ligne = Math.floor(z);
  const avanceX = adoucir(x - colonne);
  const avanceZ = adoucir(z - ligne);
  const haut = melanger(hasard(colonne, ligne), hasard(colonne + 1, ligne), avanceX);
  const bas = melanger(hasard(colonne, ligne + 1), hasard(colonne + 1, ligne + 1), avanceX);
  return melanger(haut, bas, avanceZ);
}

function hasard(colonne, ligne) {
  // Grands nombres premiers : mélangent les bits sans motif visible.
  let graine = Math.imul(colonne, 374761393) + Math.imul(ligne, 668265263);
  graine = Math.imul(graine ^ (graine >>> 13), 1274126177);
  return ((graine ^ (graine >>> 16)) >>> 0) / 4294967295;
}

const adoucir = (avance) => avance * avance * (3 - 2 * avance);
const melanger = (debut, fin, avance) => debut + (fin - debut) * avance;
