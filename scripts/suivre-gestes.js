/*
  RÔLE    : traduire les gestes en mouvements de caméra.
  REÇOIT  : la scène, la caméra, et quoi faire quand un geste se termine :
            cette fonction reçoit le point zoomé, ou rien après un déplacement.
  PRODUIT : glisser pour se déplacer, pincer ou tourner la molette pour zoomer.
*/

const SEUIL_DE_GLISSEMENT = 7; // En pixels. En dessous, c'est un toucher, pas un glissement.

export function suivreGestes(scene, camera, quandLeGesteFinit) {
  const doigts = new Map();
  let glissementCommence = false;
  let pointZoome = null;

  // Les repères sont des liens : sans cela, le navigateur croit qu'on veut
  // déplacer le lien lui-même et interrompt le glissement.
  scene.addEventListener("dragstart", (evenement) => evenement.preventDefault());

  scene.addEventListener("pointerdown", (evenement) => {
    // Sur un écran tactile, un deuxième bouton n'existe pas ; à la souris, on l'ignore.
    if (evenement.button !== 0) {
      return;
    }
    camera.arreterVol();
    if (doigts.size === 0) {
      pointZoome = null;
    }
    doigts.set(evenement.pointerId, { x: evenement.clientX, y: evenement.clientY });
    glissementCommence = doigts.size > 1;
    if (glissementCommence) {
      capturer();
    }
  });

  scene.addEventListener("pointermove", (evenement) => {
    const ancien = doigts.get(evenement.pointerId);
    if (!ancien) {
      return;
    }
    const nouveau = { x: evenement.clientX, y: evenement.clientY };

    if (!glissementCommence) {
      if (Math.hypot(nouveau.x - ancien.x, nouveau.y - ancien.y) < SEUIL_DE_GLISSEMENT) {
        return;
      }
      glissementCommence = true;
      capturer();
    }

    if (doigts.size === 1) {
      camera.glisser(ancien.x, ancien.y, nouveau.x, nouveau.y);
      doigts.set(evenement.pointerId, nouveau);
      return;
    }

    const avant = mesurerPincement(doigts);
    doigts.set(evenement.pointerId, nouveau);
    const apres = mesurerPincement(doigts);
    pointZoome = apres;
    camera.zoomer(avant.ecart / Math.max(apres.ecart, 1), apres.x, apres.y);
    camera.glisser(avant.x, avant.y, apres.x, apres.y);
  });

  // La capture dirige la suite du geste vers la scène : le bouton situé sous le
  // doigt ne reçoit donc pas de clic à la fin d'un glissement.
  function capturer() {
    scene.classList.add("est-tiree");
    for (const identifiant of doigts.keys()) {
      scene.setPointerCapture(identifiant);
    }
  }

  const lever = (evenement) => {
    if (!doigts.delete(evenement.pointerId) || doigts.size > 0) {
      return;
    }
    scene.classList.remove("est-tiree");
    if (glissementCommence) {
      quandLeGesteFinit(pointZoome);
    }
  };
  scene.addEventListener("pointerup", lever);
  scene.addEventListener("pointercancel", lever);

  let attenteMolette;
  scene.addEventListener("wheel", (evenement) => {
    evenement.preventDefault();
    camera.arreterVol();
    // Un pincement sur pavé tactile arrive avec "ctrlKey" et de petites valeurs.
    const vitesse = evenement.ctrlKey ? 0.01 : 0.0014;
    const mouvement = Math.min(Math.max(evenement.deltaY, -120), 120);
    camera.zoomer(Math.exp(mouvement * vitesse), evenement.clientX, evenement.clientY);
    // La molette n'annonce pas sa fin : on attend un court silence.
    clearTimeout(attenteMolette);
    attenteMolette = setTimeout(quandLeGesteFinit, 180, { x: evenement.clientX, y: evenement.clientY });
  }, { passive: false });
}

function mesurerPincement(doigts) {
  const [premier, second] = [...doigts.values()];
  return {
    x: (premier.x + second.x) / 2,
    y: (premier.y + second.y) / 2,
    ecart: Math.hypot(second.x - premier.x, second.y - premier.y),
  };
}
