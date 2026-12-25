/*
  RÔLE    : poser les noms, les étapes et les tracés sur le relief.
  REÇOIT  : le monde placé, l'altitude et la caméra.
  PRODUIT : des liens cliquables qui suivent le relief à chaque image.
*/

import { creerElement, nomsDesTypes } from "./creer-element.js";

const POINTS_ENTRE_ETAPES = 10;

export function creerReperes(monde, altitude, camera) {
  const couche = document.querySelector("#reperes");
  const coucheDesTraces = document.querySelector("#traces");
  const listeDesReperes = [];
  const listeDesTraces = [];
  let reperesDuSentier = [];
  let tracesDuSentier = [];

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

  for (const projet of monde.projets) {
    for (const domaine of projet.domaines) {
      listeDesTraces.push(tracer("trace-lien", suivreRelief(projet, { x: domaine.x, z: domaine.z }, altitude, 24)));
    }
  }
  for (const territoire of monde.territoires) {
    const compte = territoire.nombreProjets;
    const texte = compte === 0 ? "à explorer" : `${compte} projet${compte > 1 ? "s" : ""}`;
    listeDesReperes.push(poser(
      creerElement("a", { class: "repere repere-territoire", href: `#/territoire/${territoire.id}` },
        territoire.nom, creerElement("small", {}, texte)),
      territoire.nomX, territoire.nomZ,
    ));
  }
  for (const projet of monde.projets) {
    listeDesReperes.push(poser(
      creerElement("a", { class: "repere repere-projet", href: `#/projet/${projet.id}` }, projet.nom),
      projet.x, projet.z, "pied",
    ));
  }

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

    reperesDuSentier = projet.etapes.map((etape, rang) => poser(
      creerElement("a", {
        class: `repere repere-etape ${lieux[rang].aGauche ? "est-a-gauche" : ""}`,
        href: `#/projet/${projet.id}/${rang + 1}`,
        "data-type": etape.type,
        "aria-label": `Étape ${rang + 1}, ${nomsDesTypes[etape.type] ?? ""} : ${etape.titre}`,
      },
      creerElement("span", { class: "etape-numero" }, String(rang + 1)),
      creerElement("span", { class: "etape-titre" }, etape.titre)),
      lieux[rang].x, lieux[rang].z,
    ));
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

  function placer() {
    for (const { element, x, y, z, ancrage } of [...listeDesReperes, ...reperesDuSentier]) {
      const [pixelX, pixelY] = camera.projeter(x, y, z);
      const recul = ancrage === "pied" ? "calc(-100% - 18px)" : "-50%";
      element.style.transform = `translate(${pixelX}px, ${pixelY}px) translate(-50%, ${recul})`;
    }
    for (const { element, points } of [...listeDesTraces, ...tracesDuSentier]) {
      element.setAttribute("points", points.map((point) =>
        camera.projeter(...point).map((pixel) => pixel.toFixed(1)).join(",")).join(" "));
    }
  }

  return { placer, ouvrirSentier, marquerEtape };
}

// Le sentier monte en lacets sur le versant visible, du pied au sommet.
export function placerEtapes(projet) {
  const derniere = Math.max(projet.etapes.length - 1, 1);
  return projet.etapes.map((_, rang) => {
    const reste = 1 - rang / derniere;
    const aGauche = rang % 2 === 0;
    const ecart = rang === derniere ? 0 : 0.07 + 0.13 * reste;
    return {
      aGauche,
      x: projet.x + (aGauche ? -ecart : ecart),
      z: projet.z + 0.42 * reste,
    };
  });
}

function suivreRelief(debut, fin, altitude, nombre) {
  return Array.from({ length: nombre + 1 }, (_, rang) => {
    const avance = rang / nombre;
    const x = debut.x + (fin.x - debut.x) * avance;
    const z = debut.z + (fin.z - debut.z) * avance;
    return [x, Math.max(altitude(x, z), 0), z];
  });
}
