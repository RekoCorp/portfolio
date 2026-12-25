/*
  RÔLE    : dessiner les sceaux et les frises, à la manière des guillochis des
            billets de banque : des ondes fines, tressées avec régularité.
  REÇOIT  : une empreinte de 64 caractères.
  PRODUIT : un dessin SVG. La même empreinte donne toujours le même dessin.
*/

const TOUR_COMPLET = 2 * Math.PI;
const POINTS_PAR_BRIN = 420; // Moins de points : les courbes deviennent anguleuses.
const RAYON_INTERIEUR = 24;
const RAYON_EXTERIEUR = 97;

export function graverSceau(empreinte, { nombreAnneaux, brinsParAnneau, decalage = 0 }) {
  const octets = lireOctets(empreinte);
  const epaisseurAnneau = (RAYON_EXTERIEUR - RAYON_INTERIEUR) / nombreAnneaux;

  const listeDesTraces = Array.from({ length: nombreAnneaux }, (_, numeroAnneau) => {
    const premierOctet = (numeroAnneau * 3 + decalage) % 29;
    return tracerAnneau({
      rayonMoyen: RAYON_INTERIEUR + epaisseurAnneau * (numeroAnneau + 0.5),
      demiEpaisseur: epaisseurAnneau * 0.62, // Plus de 0,5 : les anneaux se chevauchent.
      // Nombres entiers obligatoires : sinon la courbe ne se referme pas.
      nombrePetales: 7 + (octets[premierOctet] % 17),
      nombreOndulations: 2 + (octets[premierOctet + 1] % 7),
      angleDepart: (octets[premierOctet + 2] / 255) * TOUR_COMPLET,
      nombreBrins: brinsParAnneau,
    });
  });

  return creerDessin("-100 -100 200 200", listeDesTraces);
}

export function graverFrise(empreinte) {
  const octets = lireOctets(empreinte);
  const largeur = 1600;
  const nombreBrins = 9;
  const nombreOndes = 24 + (octets[0] % 24);
  const nombreVentres = 5 + (octets[1] % 9);

  const listeDesBrins = Array.from({ length: nombreBrins }, (_, numeroBrin) => {
    const phase = (numeroBrin / nombreBrins) * TOUR_COMPLET;
    return relierPoints(1400, (avancement) => {
      const ampleur = 9 + 8 * Math.cos(avancement * nombreVentres * TOUR_COMPLET);
      const hauteur = 18 + ampleur * Math.sin(avancement * nombreOndes * TOUR_COMPLET + phase);
      return [avancement * largeur, hauteur];
    });
  });

  const dessin = creerDessin(`0 0 ${largeur} 36`, [listeDesBrins.join("")]);
  // Coupe la frise sur petit écran au lieu de l'écraser.
  dessin.setAttribute("preserveAspectRatio", "xMinYMid slice");
  return dessin;
}

function tracerAnneau(anneau) {
  return Array.from({ length: anneau.nombreBrins }, (_, numeroBrin) => {
    // Chaque brin part un peu plus loin que le précédent : c'est ce qui tresse.
    const phase = (numeroBrin / anneau.nombreBrins) * TOUR_COMPLET;
    return relierPoints(POINTS_PAR_BRIN, (avancement) => {
      const angle = avancement * TOUR_COMPLET;
      const ampleur = 0.65 + 0.35 * Math.cos(anneau.nombreOndulations * angle + anneau.angleDepart);
      const onde = Math.sin(anneau.nombrePetales * angle + phase);
      const rayon = anneau.rayonMoyen + anneau.demiEpaisseur * ampleur * onde;
      return [rayon * Math.cos(angle), rayon * Math.sin(angle)];
    });
  }).join("");
}

function relierPoints(nombreDePoints, calculerPoint) {
  let trace = "";
  for (let numero = 0; numero <= nombreDePoints; numero += 1) {
    const [horizontal, vertical] = calculerPoint(numero / nombreDePoints);
    trace += `${numero === 0 ? "M" : "L"}${horizontal.toFixed(1)} ${vertical.toFixed(1)}`;
  }
  return trace;
}

function creerDessin(cadre, listeDesTraces) {
  const espaceSvg = "http://www.w3.org/2000/svg";
  const dessin = document.createElementNS(espaceSvg, "svg");
  dessin.setAttribute("viewBox", cadre);
  dessin.setAttribute("class", "gravure");
  dessin.setAttribute("aria-hidden", "true");

  for (const trace of listeDesTraces) {
    const chemin = document.createElementNS(espaceSvg, "path");
    chemin.setAttribute("d", trace);
    dessin.append(chemin);
  }
  return dessin;
}

// Deux caractères de l'empreinte = un nombre entre 0 et 255.
function lireOctets(empreinte) {
  return empreinte.match(/../g).map((paire) => Number.parseInt(paire, 16));
}
