/*
  RÔLE    : savoir d'où l'on regarde le monde, et voler d'un lieu à l'autre.
  REÇOIT  : un point visé, une distance, la place prise par le panneau.
  PRODUIT : les calculs pour passer du monde à l'écran, et l'inverse.

  De loin, la vue est presque verticale, comme une carte. De près, elle
  s'incline pour révéler la montagne.
*/

const DEMI_OUVERTURE = Math.tan((20 * Math.PI) / 180);
const DUREE_DU_VOL = 1400; // En millisecondes.
const DISTANCE_MINIMALE = 0.9; // Plus près, le relief paraîtrait anguleux.

export function creerCamera(scene, limites, quandElleBouge) {
  // decalageX et decalageY : le milieu de la zone libre, entre -1 et 1.
  const etat = { x: 0, z: 0, distance: 5, decalageX: 0, decalageY: 0 };
  let volEnCours = null;

  const distanceDuMonde = () => distancePour(limites.demiLargeur, limites.demiHauteur, { largeur: 0, hauteur: 0, haut: 0 });

  // Distance nécessaire pour voir une zone entière à côté du panneau.
  function distancePour(demiLargeur, demiHauteur, panneau) {
    const largeurLibre = scene.clientWidth - panneau.largeur;
    const hauteurLibre = scene.clientHeight - panneau.hauteur - panneau.haut;
    const uneUnite = DEMI_OUVERTURE / scene.clientHeight;
    return Math.max(demiLargeur / (uneUnite * largeurLibre), demiHauteur / (uneUnite * hauteurLibre));
  }

  // Grossissement : combien de pixels occupe une unité du monde.
  const pixelsParUnite = () => scene.clientHeight / (2 * DEMI_OUVERTURE * etat.distance);

  function lireVue() {
    const eloignement = Math.min(Math.max((etat.distance / distanceDuMonde() - 0.12) / 0.4, 0), 1);
    const angle = ((40 + 32 * eloignement) * Math.PI) / 180;
    const sinus = Math.sin(angle);
    const cosinus = Math.cos(angle);
    return {
      oeil: [etat.x, etat.distance * sinus, etat.z + etat.distance * cosinus],
      inclinaison: [sinus, cosinus],
      ouverture: [(DEMI_OUVERTURE * scene.clientWidth) / scene.clientHeight, DEMI_OUVERTURE],
      centre: [etat.decalageX, etat.decalageY],
    };
  }

  // Du monde vers l'écran, en pixels. Même calcul que dans dessiner-relief.js.
  function projeter(x, hauteur, z) {
    const { oeil, inclinaison: [sinus, cosinus], ouverture, centre } = lireVue();
    const ecartY = hauteur - oeil[1];
    const ecartZ = z - oeil[2];
    const profondeur = -ecartY * sinus - ecartZ * cosinus;
    const montee = ecartY * cosinus - ecartZ * sinus;
    const horizontal = (x - oeil[0]) / (profondeur * ouverture[0]) + centre[0];
    const vertical = montee / (profondeur * ouverture[1]) + centre[1];
    return [((horizontal + 1) / 2) * scene.clientWidth, ((1 - vertical) / 2) * scene.clientHeight];
  }

  // De l'écran vers le niveau de la mer : quel point est sous le doigt ?
  function viserSol(pixelX, pixelY) {
    const { oeil, inclinaison: [sinus, cosinus], ouverture, centre } = lireVue();
    const versDroite = ((pixelX / scene.clientWidth) * 2 - 1 - centre[0]) * ouverture[0];
    const versHaut = (1 - (pixelY / scene.clientHeight) * 2 - centre[1]) * ouverture[1];
    // Au-dessus de l'horizon, le regard ne touche jamais le sol : on le limite.
    const descente = Math.max(sinus - versHaut * cosinus, 0.05);
    const longueur = oeil[1] / descente;
    return {
      x: oeil[0] + versDroite * longueur,
      z: oeil[2] - (cosinus + versHaut * sinus) * longueur,
    };
  }

  function deplacer(changements) {
    Object.assign(etat, changements);
    etat.distance = borner(etat.distance, DISTANCE_MINIMALE, distanceDuMonde() * 1.15);
    etat.x = borner(etat.x, -limites.demiLargeur, limites.demiLargeur);
    etat.z = borner(etat.z, -limites.demiHauteur, limites.demiHauteur);
    quandElleBouge();
  }

  // Garde sous le doigt le point du monde qu'il a saisi.
  function glisser(ancienX, ancienY, nouveauX, nouveauY) {
    const avant = viserSol(ancienX, ancienY);
    const apres = viserSol(nouveauX, nouveauY);
    deplacer({ x: etat.x + avant.x - apres.x, z: etat.z + avant.z - apres.z });
  }

  function zoomer(facteur, pixelX, pixelY) {
    const avant = viserSol(pixelX, pixelY);
    deplacer({ distance: etat.distance * facteur });
    const apres = viserSol(pixelX, pixelY);
    deplacer({ x: etat.x + avant.x - apres.x, z: etat.z + avant.z - apres.z });
  }

  function arreterVol() {
    cancelAnimationFrame(volEnCours);
    volEnCours = null;
  }

  function volerVers(arrivee) {
    arreterVol();
    const destination = { ...etat, ...arrivee };
    // Un grand déplacement peut donner la nausée : on respecte le réglage.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      deplacer(destination);
      return;
    }

    const depart = { ...etat };
    const trajet = Math.hypot(destination.x - depart.x, destination.z - depart.z);
    const debut = performance.now();

    const avancer = (maintenant) => {
      const temps = borner((maintenant - debut) / DUREE_DU_VOL, 0, 1);
      const avance = temps < 0.5 ? 4 * temps ** 3 : 1 - (-2 * temps + 2) ** 3 / 2;
      const entre = (cle) => depart[cle] + (destination[cle] - depart[cle]) * avance;
      // Prend un peu de hauteur en chemin, comme un avion.
      const altitudeDeVol = 1 + 0.25 * Math.min(trajet, 1) * Math.sin(Math.PI * avance);
      deplacer({
        x: entre("x"),
        z: entre("z"),
        decalageX: entre("decalageX"),
        decalageY: entre("decalageY"),
        distance: depart.distance * (destination.distance / depart.distance) ** avance * altitudeDeVol,
      });
      volEnCours = temps < 1 ? requestAnimationFrame(avancer) : null;
    };
    volEnCours = requestAnimationFrame(avancer);
  }

  return {
    etat, arreterVol, deplacer, distanceDuMonde, distancePour, glisser, lireVue, pixelsParUnite, projeter, volerVers, zoomer,
  };
}

function borner(valeur, minimum, maximum) {
  return Math.min(Math.max(valeur, minimum), maximum);
}
