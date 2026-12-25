/*
  RÔLE    : point d'entrée. Relie la carte, le panneau et l'adresse de la page.
  REÇOIT  : les fichiers JSON et les gestes du visiteur.
  PRODUIT : un monde à explorer.

  L'adresse décide de ce qui est ouvert :
    #/                      le monde
    #/territoire/numerique  un territoire
    #/projet/portfolio      un projet
    #/projet/portfolio/3    sa troisième étape
  Ainsi, le bouton "retour" du téléphone fonctionne et chaque lieu se partage.
*/

import { ouvrirListe, preparerListe } from "./afficher-liste.js";
import { fermerPanneau, mesurerPanneau, raconterEtape, raconterProjet, raconterTerritoire } from "./afficher-panneau.js";
import { creerReperes, placerEtapes } from "./afficher-reperes.js";
import { creerAltitude } from "./calculer-relief.js";
import { creerCamera } from "./camera.js";
import { chargerContenu } from "./charger-contenu.js";
import { creerDessinateur } from "./dessiner-relief.js";
import { placerMonde } from "./placer-monde.js";
import { suivreGestes } from "./suivre-gestes.js";
import { verifierContenu } from "./verifier-contenu.js";

const scene = document.querySelector("#scene");
const zoneDeDessin = document.querySelector("#relief");

async function demarrer() {
  const [territoiresBruts, projetsBruts] = await Promise.all([
    chargerContenu("territoires"), chargerContenu("projets"),
  ]);
  const { projets, problemes } = verifierContenu(territoiresBruts, projetsBruts);
  if (problemes.length > 0) {
    // On prévient et on s'arrête : une carte à moitié juste tromperait le visiteur.
    throw new Error(problemes.join(" "));
  }

  const monde = placerMonde(territoiresBruts, projets, scene.clientHeight > scene.clientWidth);
  preparerListe(monde.projets);

  const altitude = creerAltitude(monde);
  const dessiner = creerDessinateur(zoneDeDessin, altitude, monde.territoires);
  if (!dessiner) {
    ouvrirListe();
    throw new Error("Cet appareil ne sait pas dessiner la carte. Le bouton « Tout lire » donne accès à tous les projets.");
  }
  explorer(monde, altitude, dessiner);
}

function explorer(monde, altitude, dessiner) {
  const limites = {
    demiLargeur: Math.max(...monde.territoires.map((lieu) => Math.abs(lieu.x))) + 0.48,
    demiHauteur: Math.max(...monde.territoires.map((lieu) => Math.abs(lieu.z))) + 0.62,
  };
  const camera = creerCamera(scene, limites, demanderImage);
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
    const { niveau, territoire, projet, numero } = lireAdresse(monde);
    document.body.dataset.niveau = niveau;

    if (projet !== projetOuvert) {
      projetOuvert = projet;
      reperes.ouvrirSentier(projet);
    }
    reperes.marquerEtape(numero);

    if (numero > 0) {
      raconterEtape(projet, numero);
    } else if (projet) {
      raconterProjet(projet);
    } else if (territoire) {
      raconterTerritoire(territoire, monde.projets);
    } else {
      fermerPanneau();
    }

    const panneau = mesurerPanneau();
    const destination = {
      decalageX: -panneau.largeur / scene.clientWidth,
      decalageY: panneau.hauteur / scene.clientHeight,
      ...(garderLaVue ? {} : choisirVue({ territoire, projet, numero }, panneau)),
    };
    garderLaVue = false;
    if (enVolant) {
      camera.volerVers(destination);
    } else {
      camera.arreterVol();
      camera.deplacer(destination);
    }
  }

  function choisirVue({ territoire, projet, numero }, panneau) {
    if (projet) {
      distanceDuProjet = camera.distancePour(0.48, 0.66, panneau);
    }
    if (numero > 0) {
      const lieu = placerEtapes(projet)[numero - 1];
      // À mi-chemin vers le sommet : la montagne reste visible.
      return {
        x: (lieu.x + projet.x) / 2,
        z: (lieu.z + projet.z) / 2 - 0.12,
        distance: distanceDuProjet * 0.78,
      };
    }
    if (projet) {
      return { x: projet.x, z: projet.z - 0.1, distance: distanceDuProjet };
    }
    if (territoire) {
      return { x: territoire.x, z: territoire.z, distance: camera.distancePour(0.62, 0.62, panneau) };
    }
    return { x: 0, z: 0, distance: camera.distanceDuMonde() };
  }

  // Zoomer assez près ouvre le projet. Dézoomer assez loin le referme.
  function accorderAdresseAuZoom() {
    const { distance, x, z } = camera.etat;
    if (projetOuvert) {
      if (distance > distanceDuProjet * 1.5) {
        garderLaVue = true;
        location.hash = "#/";
      }
      return;
    }
    const seuil = camera.distancePour(0.45, 0.45, { largeur: 0, hauteur: 0 });
    const proche = monde.projets.find((projet) => Math.hypot(projet.x - x, projet.z - z) < 0.35);
    if (proche && distance < seuil) {
      location.hash = `#/projet/${proche.id}`;
    }
  }

  function zoomerParBouton(facteur) {
    camera.volerVers({ distance: camera.etat.distance * facteur });
    // Le vol dure un instant : on compare l'arrivée, pas le départ.
    setTimeout(accorderAdresseAuZoom, 1450);
  }

  document.querySelector("#zoom-plus").addEventListener("click", () => zoomerParBouton(0.6));
  document.querySelector("#zoom-moins").addEventListener("click", () => zoomerParBouton(1.65));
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

function lireAdresse(monde) {
  const [sorte, identifiant, numeroEcrit] = location.hash.replace(/^#\/?/, "").split("/");
  const projet = sorte === "projet" ? monde.projets.find(({ id }) => id === identifiant) : undefined;
  if (projet) {
    const numero = Number(numeroEcrit);
    const estValide = Number.isInteger(numero) && numero >= 1 && numero <= projet.etapes.length;
    return { niveau: "projet", projet, numero: estValide ? numero : 0 };
  }
  const territoire = sorte === "territoire" ? monde.territoires.find(({ id }) => id === identifiant) : undefined;
  return { niveau: territoire ? "territoire" : "monde", territoire, projet: null, numero: 0 };
}

demarrer().catch((erreur) => {
  const message = document.querySelector("#message");
  message.textContent = erreur.message;
  message.hidden = false;
});
