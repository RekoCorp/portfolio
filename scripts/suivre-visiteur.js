/*
  RÔLE    : faire répondre la page aux gestes du visiteur.
  REÇOIT  : la position de lecture et celle du pointeur.
  PRODUIT : le menu qui indique l'espace lu ; le sceau qui suit la souris.
*/

export function suivreLecture() {
  const menu = document.querySelector(".menu");

  const observateur = new IntersectionObserver(
    (listeDesChangements) => {
      const sectionLue = listeDesChangements.find((changement) => changement.isIntersecting);
      if (sectionLue) {
        indiquerSection(menu, sectionLue.target.id);
      }
    },
    // Ne garde qu'une fine bande au milieu de l'écran : une seule section à la fois.
    { rootMargin: "-45% 0px -54% 0px" },
  );

  document.querySelectorAll("main > section").forEach((section) => observateur.observe(section));
}

function indiquerSection(menu, identifiant) {
  menu.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const lien = menu.querySelector(`a[href="#${identifiant}"]`);
  lien.setAttribute("aria-current", "true");

  // Sur téléphone, le menu défile pour garder l'espace lu au centre.
  // scrollIntoView déplacerait aussi la page : on ne bouge que le menu.
  menu.scrollLeft = lien.offsetLeft - (menu.clientWidth - lien.offsetWidth) / 2;
}

export function suivrePointeur(zoneDuSceau) {
  const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)");
  const amplitudeEnDegres = 14;

  document.querySelector("#declaration").addEventListener("pointermove", (evenement) => {
    // Au doigt, le geste sert à défiler : seul le défilement fait tourner le sceau.
    if (mouvementReduit.matches || evenement.pointerType !== "mouse") {
      return;
    }
    const positionCentree = evenement.clientX / innerWidth - 0.5;
    zoneDuSceau.style.setProperty("--decalage-pointeur", `${positionCentree * amplitudeEnDegres}deg`);
  });
}
