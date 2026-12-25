/*
  RÔLE    : poser les noms, les étapes et les tracés sur le relief.
  REÇOIT  : le monde placé, l'altitude et la caméra.
  PRODUIT : des repères qui suivent le relief à chaque image.

  Plus on zoome, plus la carte se découpe :
    "continents" de loin, "familles" ensuite, "domaines" de près.
*/

import { creerElement, nomsDesTypes } from "./creer-element.js";
import { TAILLE_DES_PROJETS } from "./placer-monde.js";

const POINTS_ENTRE_ETAPES = 10;
// Grossissement, en pixels par unité, à partir duquel les noms ont assez de place.
const SEUIL_DES_FAMILLES = 125;
const SEUIL_DES_DOMAINES = 500;

export function creerReperes(monde, altitude, camera) {
  const couche = document.querySelector("#reperes");
  const coucheDesTraces = document.querySelector("#traces");
  let reperesDuSentier = [];
  let tracesDuSentier = [];
  let reperesChoisis = [];
  let traceDuCroisement = [];

  // ancrage : quelle partie du repère touche le point. "centre" ou "pied".
  const poser = (element, x, z, ancrage = "centre") => {
    couche.append(element);
    return { element, x, z, y: Math.max(altitude(x, z), 0), ancrage };
  };

  const tracer = (classe, points) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    element.setAttribute("class", classe);
    coucheDesTraces.append(element);
    return { element, points };
  };

  const reperesParDetail = {
    continents: monde.continents.map((continent) => poser(
      creerElement("a", { class: "repere nom-lieu nom-continent", href: `#/continent/${continent.id}` }, continent.nom),
      continent.x, continent.nomZ)),
    familles: monde.familles.map((famille) => poser(
      creerElement("a", { class: "repere nom-lieu nom-famille", href: `#/famille/${famille.id}` }, famille.nom),
      famille.nomX, famille.nomZ)),
    domaines: monde.familles.flatMap((famille) => famille.domaines.map((domaine, rang) => {
      // Les domaines entourent le nom de leur famille.
      const angle = ((rang + 0.5) / famille.domaines.length) * 2 * Math.PI - Math.PI / 2;
      return poser(creerElement("span", { class: "repere nom-lieu nom-domaine" }, domaine),
        famille.nomX + 0.2 * Math.cos(angle), famille.nomZ + 0.17 * Math.sin(angle));
    })),
  };
  const reperesDesProjets = monde.projets.map((projet) => poser(
    creerElement("a", { class: `repere repere-projet ${projet.aVenir ? "est-a-venir" : ""}`, href: `#/projet/${projet.id}` }, projet.nom),
    projet.x, projet.z, "pied"));

  const tracesDuMonde = [
    // L'IA est le cœur : elle irrigue chaque continent et chaque projet.
    ...monde.continents.slice(1).map((continent) =>
      tracer("trace-artere", suivreRelief(monde.coeur, continent, altitude, 24))),
    ...monde.projets.map((projet) => tracer("trace-coeur", suivreRelief(monde.coeur, projet, altitude, 24))),
    // Un projet est relié à toutes les familles qu'il croise.
    ...monde.projets.flatMap((projet) => projet.familles.slice(1).map((famille) =>
      tracer("trace-lien", suivreRelief(projet, famille, altitude, 24)))),
    // Une route va du projet d'origine à celui qu'il a fait naître.
    ...monde.projets.flatMap((projet) => (projet.vientDe ?? []).map(({ projet: id }) => {
      const origine = monde.projets.find((autre) => autre.id === id);
      const route = tracer("trace-route", suivreRelief(origine, projet, altitude, 24, 0.18));
      route.element.setAttribute("marker-end", "url(#fleche)");
      return route;
    })),
  ];

  // Remplace le sentier affiché. "null" le retire.
  function ouvrirSentier(projet) {
    [...reperesDuSentier, ...tracesDuSentier].forEach(({ element }) => element.remove());
    reperesDuSentier = [];
    tracesDuSentier = [];
    if (!projet) {
      return;
    }

    const lieux = placerEtapes(projet);
    const pointsDuSentier = lieux.slice(1).flatMap((lieu, rang) =>
      suivreRelief(lieux[rang], lieu, altitude, POINTS_ENTRE_ETAPES));
    tracesDuSentier = [
      tracer("trace-sentier", pointsDuSentier),
      tracer("trace-sentier est-parcouru", []),
    ];
    tracesDuSentier[1].pointsComplets = pointsDuSentier;

    reperesDuSentier = projet.etapes.map((etape, rang) => {
      const element = creerElement("a", {
        class: `repere repere-etape ${lieux[rang].aGauche ? "est-a-gauche" : ""}`,
        href: `#/projet/${projet.id}/${rang + 1}`,
        "data-type": etape.type,
        "aria-label": `Étape ${rang + 1}, ${nomsDesTypes[etape.type]} : ${etape.titre}`,
      },
      creerElement("span", { class: "etape-numero" }, String(rang + 1)),
      creerElement("span", { class: "etape-titre" }, etape.titre));
      // Les points arrivent l'un après l'autre, quand la caméra se pose.
      element.style.setProperty("--retard", `${0.7 + rang * 0.13}s`);
      return poser(element, lieux[rang].x, lieux[rang].z);
    });
  }

  // Relie l'IA et deux familles en triangle. Une liste vide efface le triangle.
  function montrerCroisement(familles) {
    reperesChoisis.forEach(({ element }) => element.classList.remove("est-choisi"));
    traceDuCroisement.forEach(({ element }) => element.remove());
    reperesChoisis = [];
    traceDuCroisement = [];
    if (familles.length === 0) {
      return;
    }

    const sommets = [monde.coeur, ...familles];
    reperesChoisis = sommets.map((famille) => reperesParDetail.familles[monde.familles.indexOf(famille)]);
    reperesChoisis.forEach(({ element }) => element.classList.add("est-choisi"));
    traceDuCroisement = [tracer("trace-croisement", sommets.flatMap((famille, rang) =>
      suivreRelief(famille, sommets[(rang + 1) % sommets.length], altitude, 24)))];
  }

  // numero : 1 pour la première étape, 0 pour aucune.
  function marquerEtape(numero) {
    reperesDuSentier.forEach(({ element }, rang) => {
      element.toggleAttribute("aria-current", rang + 1 === numero);
    });
    const [, parcouru] = tracesDuSentier;
    if (parcouru) {
      parcouru.points = parcouru.pointsComplets.slice(0, Math.max(numero - 1, 0) * (POINTS_ENTRE_ETAPES + 1));
    }
  }

  function choisirDetail() {
    const grossissement = camera.pixelsParUnite();
    // Sur un très grand écran, la vue du monde entier garde ses continents.
    const estVueDuMonde = camera.etat.distance > camera.distanceDuMonde() * 0.9;
    if (estVueDuMonde || grossissement < SEUIL_DES_FAMILLES) {
      return "continents";
    }
    return grossissement < SEUIL_DES_DOMAINES ? "familles" : "domaines";
  }

  function placer() {
    const detail = choisirDetail();
    document.body.dataset.detail = detail;

    // Seuls les noms affichés sont déplacés : il y en a plus de cinq cents.
    const visibles = document.body.dataset.niveau === "projet"
      ? reperesDuSentier
      : [
        ...reperesParDetail[detail],
        ...(detail === "domaines" ? reperesParDetail.familles : []),
        ...reperesDesProjets,
      ];
    visibles.forEach(placerRepere);
    reperesChoisis.forEach(garderDansEcran);

    const traces = document.body.dataset.niveau === "projet"
      ? tracesDuSentier
      : [...tracesDuMonde, ...traceDuCroisement];
    for (const { element, points } of traces) {
      element.setAttribute("points", points.map((point) =>
        camera.projeter(...point).map((pixel) => pixel.toFixed(1)).join(",")).join(" "));
    }
  }

  function placerRepere({ element, x, y, z, ancrage }) {
    const [pixelX, pixelY] = camera.projeter(x, y, z);
    const marge = 120;
    const estHorsEcran = pixelX < -marge || pixelY < -marge
      || pixelX > innerWidth + marge || pixelY > innerHeight + marge;
    element.style.visibility = estHorsEcran ? "hidden" : "visible";
    if (!estHorsEcran) {
      const recul = ancrage === "pied" ? "calc(-100% - 18px)" : "-50%";
      element.style.transform = `translate(${pixelX}px, ${pixelY}px) translate(-50%, ${recul})`;
    }
  }

  // Les trois noms d'un croisement doivent tous se lire, même au bord du monde.
  function garderDansEcran({ element, x, y, z }) {
    const [pixelX, pixelY] = camera.projeter(x, y, z);
    const marge = element.offsetWidth / 2 + 8;
    const horizontal = Math.min(Math.max(pixelX, marge), innerWidth - marge);
    element.style.visibility = "visible";
    element.style.transform = `translate(${horizontal}px, ${pixelY}px) translate(-50%, -50%)`;
  }

  return { placer, ouvrirSentier, marquerEtape, montrerCroisement };
}

// Le sentier monte en lacets sur le versant visible, du pied au sommet.
export function placerEtapes(projet) {
  const derniere = Math.max(projet.etapes.length - 1, 1);
  return projet.etapes.map((_, rang) => {
    const reste = 1 - rang / derniere;
    const aGauche = rang % 2 === 0;
    const ecart = (rang === derniere ? 0 : 0.07 + 0.13 * reste) * TAILLE_DES_PROJETS;
    return {
      aGauche,
      x: projet.x + (aGauche ? -ecart : ecart),
      z: projet.z + 0.42 * reste * TAILLE_DES_PROJETS,
    };
  });
}

// courbure : écart au milieu du trajet, pour distinguer une route d'un simple lien.
function suivreRelief(debut, fin, altitude, nombre, courbure = 0) {
  const longueurX = fin.x - debut.x;
  const longueurZ = fin.z - debut.z;
  return Array.from({ length: nombre + 1 }, (_, rang) => {
    const avance = rang / nombre;
    const ecart = courbure * Math.sin(Math.PI * avance);
    const x = debut.x + longueurX * avance - longueurZ * ecart;
    const z = debut.z + longueurZ * avance + longueurX * ecart;
    return [x, Math.max(altitude(x, z), 0), z];
  });
}
