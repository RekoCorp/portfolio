/*
  RÔLE    : point d'entrée. Relie la carte, le panneau et l'adresse de la page.
  REÇOIT  : les fichiers JSON et les gestes du visiteur.
  PRODUIT : un monde à explorer.

  L'adresse décide de ce qui est ouvert :
    #/                      le monde
    #/continent/sciences    un continent
    #/famille/ia            une famille de domaines
    #/croisement/bois/eau   l'IA croisée avec deux familles
    #/projet/portfolio      un projet
    #/projet/portfolio/3    sa troisième étape
  Ainsi, le bouton "retour" du téléphone fonctionne et chaque lieu se partage.
*/

import { preparerBoussole } from "./afficher-boussole.js";
import { ouvrirListe, preparerListe } from "./afficher-liste.js";
import { fermerPanneau, mesurerPanneau,
  raconterContinent, raconterCroisement, raconterEtape, raconterFamille, raconterProjet } from "./afficher-panneau.js";
import { creerReperes, placerEtapes } from "./afficher-reperes.js";
import { creerAltitude } from "./calculer-relief.js";
import { creerCamera } from "./camera.js";
import { chargerContenu } from "./charger-contenu.js";
import { creerDessinateur } from "./dessiner-relief.js";
import { placerMonde, TAILLE_DES_PROJETS } from "./placer-monde.js";
import { suivreGestes } from "./suivre-gestes.js";
import { trouverProblemes } from "./verifier-contenu.js";

const scene = document.querySelector("#scene");
const zoneDeDessin = document.querySelector("#relief");

async function demarrer() {
  const [continents, projets, boussole] = await Promise.all([
    chargerContenu("domaines"), chargerContenu("projets"), chargerContenu("boussole"),
  ]);
  preparerBoussole(boussole);
  const problemes = trouverProblemes(continents, projets);
  if (problemes.length > 0) {
    // On prévient et on s'arrête : une carte à moitié juste tromperait le visiteur.
    throw new Error(problemes.join(" "));
  }

  const monde = placerMonde(continents, projets, scene.clientHeight > scene.clientWidth);
  preparerListe(monde);

  const altitude = creerAltitude(monde);
  const dessiner = creerDessinateur(zoneDeDessin, altitude, monde);
  if (!dessiner) {
    ouvrirListe();
    throw new Error("Cet appareil ne sait pas dessiner la carte. Le bouton « Tout lire » donne accès à tous les projets.");
  }
  explorer(monde, altitude, dessiner);
}

function explorer(monde, altitude, dessiner) {
  const camera = creerCamera(scene, monde.limites, demanderImage);
  const reperes = creerReperes(monde, altitude, camera);
  let projetOuvert = null;
  let distanceDuProjet = 0;
  let garderLaVue = false;
  let imageDemandee = false;

  // On ne redessine que si quelque chose a bougé : la batterie est préservée.
  function demanderImage() {
    if (imageDemandee) {
      return;
    }
    imageDemandee = true;
    requestAnimationFrame(() => {
      imageDemandee = false;
      dessiner(camera.lireVue());
      reperes.placer();
    });
  }

  function suivreAdresse({ enVolant = true } = {}) {
    const lieu = lireAdresse(monde);
    const { niveau, continent, famille, croisement, projet, numero } = lieu;
    document.body.dataset.niveau = niveau;

    if (projet !== projetOuvert) {
      projetOuvert = projet;
      reperes.ouvrirSentier(projet);
    }
    reperes.marquerEtape(numero);
    reperes.montrerCroisement(croisement ?? []);

    if (numero > 0) {
      raconterEtape(projet, numero);
    } else if (projet) {
      raconterProjet(projet, monde.projets);
    } else if (croisement) {
      raconterCroisement(croisement, tirerCroisement(monde, croisement));
    } else if (famille) {
      raconterFamille(famille, continent);
    } else if (continent) {
      raconterContinent(continent);
    } else {
      fermerPanneau();
    }

    const panneau = mesurerPanneau();
    const destination = {
      decalageX: -panneau.largeur / scene.clientWidth,
      decalageY: (panneau.hauteur - panneau.haut) / scene.clientHeight,
      ...(garderLaVue ? {} : choisirVue(lieu, panneau)),
    };
    garderLaVue = false;
    if (enVolant) {
      camera.volerVers(destination);
    } else {
      camera.arreterVol();
      camera.deplacer(destination);
    }
  }

  function choisirVue({ continent, famille, croisement, projet, numero }, panneau) {
    const taille = TAILLE_DES_PROJETS;
    if (projet) {
      distanceDuProjet = camera.distancePour(0.48 * taille, 0.76 * taille, panneau);
    }
    if (numero > 0) {
      const etape = placerEtapes(projet)[numero - 1];
      // À mi-chemin vers le sommet : la montagne reste visible.
      return {
        x: (etape.x + projet.x) / 2,
        z: (etape.z + projet.z) / 2 - 0.12 * taille,
        distance: distanceDuProjet * 0.78,
      };
    }
    if (projet) {
      return { x: projet.x, z: projet.z - 0.17 * taille, distance: distanceDuProjet };
    }
    if (croisement) {
      return cadrer([monde.coeur, ...croisement], panneau);
    }
    if (famille) {
      return { x: famille.nomX, z: famille.nomZ, distance: camera.distancePour(0.34, 0.34, panneau) };
    }
    if (continent) {
      return { x: continent.x, z: continent.z, distance: camera.distancePour(continent.rayon * 0.85, continent.rayon * 0.85, panneau) };
    }
    // Vu de biais, le sud paraît plus grand que le nord : on vise un peu plus au sud.
    return { x: 0, z: 0.25, distance: camera.distanceDuMonde() * 1.03 };
  }

  // Trouve la vue qui contient tous les lieux donnés.
  function cadrer(lieux, panneau) {
    const etendue = (cle) => {
      const valeurs = lieux.map((lieu) => lieu[cle]);
      const minimum = Math.min(...valeurs);
      const maximum = Math.max(...valeurs);
      return { milieu: (minimum + maximum) / 2, moitie: (maximum - minimum) / 2 + 0.75 };
    };
    const largeur = etendue("x");
    const hauteur = etendue("z");
    return {
      x: largeur.milieu,
      z: hauteur.milieu,
      distance: camera.distancePour(largeur.moitie, hauteur.moitie, panneau),
    };
  }

  // Zoomer assez près ouvre le projet. Dézoomer assez loin le referme.
  function accorderAdresseAuZoom(pointZoome) {
    const { distance } = camera.etat;
    if (projetOuvert) {
      if (distance > distanceDuProjet * 1.5) {
        garderLaVue = true;
        location.hash = "#/";
      }
      return;
    }
    const seuil = camera.distancePour(0.45, 0.6, { largeur: 0, hauteur: 0, haut: 0 });
    if (!pointZoome || distance > seuil) {
      return;
    }
    // Le projet doit être sous les doigts : sinon, on explore les domaines voisins.
    const proche = monde.projets.find((projet) => {
      const [pixelX, pixelY] = camera.projeter(projet.x, altitude(projet.x, projet.z), projet.z);
      return Math.hypot(pixelX - pointZoome.x, pixelY - pointZoome.y) < 0.3 * camera.pixelsParUnite();
    });
    if (proche) {
      location.hash = `#/projet/${proche.id}`;
    }
  }

  function zoomerParBouton(facteur) {
    camera.volerVers({ distance: camera.etat.distance * facteur });
    // Le vol dure un instant : on compare l'arrivée, pas le départ.
    setTimeout(accorderAdresseAuZoom, 1450, { x: scene.clientWidth / 2, y: scene.clientHeight / 2 });
  }

  document.querySelector("#zoom-plus").addEventListener("click", () => zoomerParBouton(0.6));
  document.querySelector("#zoom-moins").addEventListener("click", () => zoomerParBouton(1.65));
  document.querySelector("#croiser").addEventListener("click", () => {
    location.hash = tirerCroisement(monde, lireAdresse(monde).croisement ?? []);
  });
  suivreGestes(scene, camera, accorderAdresseAuZoom);

  // Déjà sur le monde, "Monde" ne change pas l'adresse : on recentre quand même.
  document.querySelectorAll('a[href="#/"]').forEach((lien) => lien.addEventListener("click", () => {
    if (lireAdresse(monde).niveau === "monde") {
      suivreAdresse();
    }
  }));

  addEventListener("hashchange", () => suivreAdresse());
  addEventListener("resize", () => suivreAdresse({ enVolant: false }));
  zoneDeDessin.addEventListener("relief-a-redessiner", demanderImage);

  // À l'ouverture, on descend du ciel. Sinon, on ne comprend pas que c'est un monde.
  camera.deplacer({ distance: camera.distanceDuMonde() * 1.15 });
  suivreAdresse();
}

// Choisit deux familles de deux continents différents, hors technologie.
function tirerCroisement(monde, precedent) {
  const [, ...continents] = monde.continents;
  const tirer = (liste) => liste[Math.floor(Math.random() * liste.length)];
  const premier = tirer(continents);
  const second = tirer(continents.filter((continent) => continent !== premier));
  const familles = [premier, second].map((continent) =>
    tirer(continent.familles.filter((famille) => !precedent.includes(famille))));
  return `#/croisement/${familles.map((famille) => famille.id).join("/")}`;
}

function lireAdresse(monde) {
  const [sorte, identifiant, numeroEcrit] = location.hash.replace(/^#\/?/, "").split("/");
  const projet = sorte === "projet" ? monde.projets.find(({ id }) => id === identifiant) : undefined;
  if (projet) {
    const numero = Number(numeroEcrit);
    const estValide = Number.isInteger(numero) && numero >= 1 && numero <= projet.etapes.length;
    return { niveau: "projet", projet, numero: estValide ? numero : 0 };
  }
  if (sorte === "croisement") {
    const croisement = [identifiant, numeroEcrit]
      .map((id) => monde.familles.find((famille) => famille.id === id))
      .filter(Boolean);
    if (croisement.length === 2) {
      return { niveau: "lieu", croisement, projet: null, numero: 0 };
    }
  }

  const famille = sorte === "famille" ? monde.familles.find(({ id }) => id === identifiant) : undefined;
  const continent = famille
    ? monde.continents.find(({ familles }) => familles.includes(famille))
    : monde.continents.find(({ id }) => sorte === "continent" && id === identifiant);
  return { niveau: continent ? "lieu" : "monde", continent, famille, projet: null, numero: 0 };
}

demarrer().catch((erreur) => {
  const message = document.querySelector("#message");
  message.textContent = erreur.message;
  message.hidden = false;
});
