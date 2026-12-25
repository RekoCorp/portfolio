/*
  RÔLE    : passer de la lumière du jour à la lumière UV.
  REÇOIT  : le dernier choix du visiteur, ou le réglage de son appareil.
  PRODUIT : l'attribut data-lumiere sur la page, lu par styles/variables.css.

  Ce fichier est chargé avant l'affichage, contrairement aux autres : il évite
  un éclair clair à ceux qui ont choisi la lumière UV.
*/
{
  const cleDeStockage = "lumiere";
  const racine = document.documentElement;

  // La mémoire du navigateur peut être interdite (navigation privée, réglages) :
  // la page doit alors continuer sans elle.
  const lireChoix = () => {
    try {
      return localStorage.getItem(cleDeStockage);
    } catch {
      return null;
    }
  };

  const retenirChoix = (lumiere) => {
    try {
      localStorage.setItem(cleDeStockage, lumiere);
    } catch {
      // Rien à faire : le choix vaudra seulement pour cette visite.
    }
  };

  const appareilEnModeSombre = matchMedia("(prefers-color-scheme: dark)").matches;
  racine.dataset.lumiere = lireChoix() ?? (appareilEnModeSombre ? "uv" : "jour");

  document.addEventListener("DOMContentLoaded", () => {
    const bouton = document.querySelector("#bouton-lumiere");
    const indiquerEtat = () =>
      bouton.setAttribute("aria-pressed", String(racine.dataset.lumiere === "uv"));

    bouton.addEventListener("click", () => {
      racine.dataset.lumiere = racine.dataset.lumiere === "uv" ? "jour" : "uv";
      retenirChoix(racine.dataset.lumiere);
      indiquerEtat();
    });

    indiquerEtat();
    bouton.hidden = false;
  });
}
