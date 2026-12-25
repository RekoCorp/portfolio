/*
  RÔLE    : repérer les oublis dans les fichiers JSON avant de dessiner.
  REÇOIT  : les continents et les projets bruts.
  PRODUIT : la liste des problèmes, en français. Vide si tout va bien.
*/

import { nomsDesTypes } from "./creer-element.js";
import { ID_DU_COEUR } from "./placer-monde.js";

export function trouverProblemes(continents, projets) {
  const familles = continents.flatMap((continent) => continent.familles ?? []);
  return [
    ...continents.flatMap(verifierContinent),
    ...signalerDoublons([...familles, ...projets]),
    ...projets.flatMap((projet, rang) => verifierProjet(projet, rang, familles, projets)),
  ];
}

function verifierContinent({ nom, couleur, familles }) {
  const problemes = [];
  if (!/^#[0-9a-f]{6}$/i.test(couleur)) {
    problemes.push(`Continent « ${nom} » : la couleur doit ressembler à #6f9fd8.`);
  }
  if (!familles?.length) {
    problemes.push(`Continent « ${nom} » : il faut au moins une famille.`);
  }
  return problemes;
}

function signalerDoublons(elements) {
  const identifiants = elements.map((element) => element.id);
  return identifiants
    .filter((id, rang) => id && identifiants.indexOf(id) !== rang)
    .map((id) => `L'identifiant « ${id} » est utilisé deux fois.`);
}

function verifierProjet(projet, rang, familles, projets) {
  const problemes = [];
  const signaler = (texte) => problemes.push(`Projet « ${projet.nom ?? rang + 1} » : ${texte}`);
  const existe = (liste, id) => liste.some((element) => element.id === id);

  for (const cle of ["id", "nom", "question"]) {
    if (!projet[cle]) {
      signaler(`il manque « ${cle} ».`);
    }
  }
  if (!projet.familles?.length) {
    signaler("il faut au moins une famille.");
  }
  if (projet.familles?.includes(ID_DU_COEUR)) {
    signaler("l'IA est déjà le cœur de chaque projet : retirez-la de « familles ».");
  }
  for (const id of projet.familles ?? []) {
    if (!existe(familles, id)) {
      signaler(`la famille « ${id} » n'existe pas dans domaines.json.`);
    }
  }
  for (const { projet: id } of projet.vientDe ?? []) {
    if (!existe(projets, id)) {
      signaler(`« vientDe » cite un projet inconnu, « ${id} ».`);
    }
  }
  if (!projet.etapes?.length) {
    signaler("il faut au moins une étape.");
  }
  for (const etape of projet.etapes ?? []) {
    if (!nomsDesTypes[etape.type]) {
      signaler(`type d'étape inconnu « ${etape.type} ».`);
    }
    if (!etape.titre || !etape.texte) {
      signaler("une étape n'a pas de « titre » ou de « texte ».");
    }
  }
  return problemes;
}
