/*
  RÔLE    : dessiner le relief avec la carte graphique (WebGL2).
  REÇOIT  : la zone de dessin, la fonction d'altitude, les territoires.
  PRODUIT : une fonction dessiner(camera), ou null si l'appareil ne sait pas faire.

  Le relief est un grand filet de points. Le premier programme place chaque
  point à l'écran, le second choisit la couleur de chaque pixel.
*/

const POINTS_PAR_COTE = 380; // Plus : relief plus fin, mais ouverture plus lente.

const PLACER_LES_POINTS = `#version 300 es
in vec3 position;   // est-ouest, altitude, nord-sud
in vec2 pente;
in vec3 teinte;
uniform vec3 oeil;
uniform vec2 inclinaison;  // sinus et cosinus
uniform vec2 ouverture;    // horizontale et verticale
uniform vec2 centre;       // milieu de la zone libre de l'écran
out float altitude;
out vec2 penteLue;
out vec3 teinteLue;
void main() {
  altitude = position.y;
  penteLue = pente;
  teinteLue = teinte;
  // La mer est plate, quelle que soit sa profondeur. Même calcul que
  // "projeter" dans camera.js : les deux doivent rester identiques.
  vec3 ecart = vec3(position.x, max(position.y, 0.0), position.z) - oeil;
  float profondeur = -ecart.y * inclinaison.x - ecart.z * inclinaison.y;
  float montee = ecart.y * inclinaison.y - ecart.z * inclinaison.x;
  float pres = 0.05;
  float loin = 30.0;
  gl_Position = vec4(
    ecart.x / ouverture.x + centre.x * profondeur,
    montee / ouverture.y + centre.y * profondeur,
    (profondeur * (loin + pres) - 2.0 * loin * pres) / (loin - pres),
    profondeur);
}`;

const COLORIER_LES_PIXELS = `#version 300 es
precision highp float;
in float altitude;
in vec2 penteLue;
in vec3 teinteLue;
out vec4 couleur;

const vec3 MER_CLAIRE = vec3(0.68, 0.85, 0.87);
const vec3 MER_PROFONDE = vec3(0.365, 0.616, 0.71);
const vec3 SOMMET = vec3(1.0, 0.975, 0.93);
const vec3 COURBE = vec3(0.42, 0.22, 0.14);

// Vaut 1 sur une ligne d'altitude, 0 ailleurs, avec un bord lissé.
float ligne(float valeur, float epaisseur) {
  float largeur = fwidth(valeur);
  float distance = abs(fract(valeur - 0.5) - 0.5) / max(largeur, 0.00001);
  float trait = 1.0 - smoothstep(epaisseur - 0.6, epaisseur + 0.6, distance);
  // Trop serrées, les lignes formeraient une tache : on les efface.
  return trait * (1.0 - smoothstep(0.25, 0.6, largeur));
}

void main() {
  if (altitude < 0.0) {
    float fond = clamp(-altitude / 0.075, 0.0, 1.0);
    float paliers = floor(fond * 4.0) / 4.0;
    couleur = vec4(mix(MER_CLAIRE, MER_PROFONDE, paliers), 1.0);
  } else {
    vec3 terre = mix(teinteLue, SOMMET, smoothstep(0.2, 0.62, altitude));
    // Lumière venue du nord-ouest, la convention des cartes.
    vec3 surface = normalize(vec3(-penteLue.x, 1.0, -penteLue.y));
    float lumiere = clamp(dot(surface, normalize(vec3(-0.65, 0.75, -0.35))), 0.0, 1.0);
    // Ombres bleutées et lumières chaudes : donne du volume sans noircir.
    terre *= mix(vec3(0.6, 0.62, 0.76), vec3(1.14, 1.1, 1.03), smoothstep(0.1, 0.95, lumiere));
    terre = mix(terre, COURBE, 0.3 * ligne(altitude / 0.02, 0.5));
    terre = mix(terre, COURBE, 0.45 * ligne(altitude / 0.1, 0.9));
    couleur = vec4(terre, 1.0);
  }
  // Le trait de côte.
  float cote = 1.0 - smoothstep(0.7, 1.7, abs(altitude) / max(fwidth(altitude), 0.00001));
  // Sur un fond presque plat, le trait s'étalerait en tache : on l'efface.
  cote *= smoothstep(0.02, 0.1, length(penteLue));
  couleur.rgb = mix(couleur.rgb, vec3(0.09, 0.19, 0.25), 0.8 * cote);
}`;

export function creerDessinateur(zoneDeDessin, altitude, territoires) {
  const filet = construireFilet(altitude, territoires);
  let preparation = preparer(zoneDeDessin, filet);
  if (!preparation) {
    return null;
  }

  // Un téléphone peut reprendre la carte graphique quand on change d'application.
  zoneDeDessin.addEventListener("webglcontextlost", (evenement) => evenement.preventDefault());
  zoneDeDessin.addEventListener("webglcontextrestored", () => {
    preparation = preparer(zoneDeDessin, filet);
    zoneDeDessin.dispatchEvent(new CustomEvent("relief-a-redessiner"));
  });

  return function dessiner(camera) {
    const { gl, reglages, nombreIndices } = preparation;
    ajusterResolution(zoneDeDessin, gl);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(reglages.oeil, ...camera.oeil);
    gl.uniform2f(reglages.inclinaison, ...camera.inclinaison);
    gl.uniform2f(reglages.ouverture, ...camera.ouverture);
    gl.uniform2f(reglages.centre, ...camera.centre);
    gl.drawElements(gl.TRIANGLES, nombreIndices, gl.UNSIGNED_INT, 0);
  };
}

function preparer(zoneDeDessin, filet) {
  const gl = zoneDeDessin.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) {
    return null;
  }

  const programme = gl.createProgram();
  gl.attachShader(programme, compiler(gl, gl.VERTEX_SHADER, PLACER_LES_POINTS));
  gl.attachShader(programme, compiler(gl, gl.FRAGMENT_SHADER, COLORIER_LES_PIXELS));
  gl.linkProgram(programme);
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) {
    return null;
  }
  gl.useProgram(programme);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, filet.points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, filet.indices, gl.STATIC_DRAW);

  // Chaque point occupe 8 nombres de 4 octets : position, pente, teinte.
  let depart = 0;
  for (const [nom, taille] of [["position", 3], ["pente", 2], ["teinte", 3]]) {
    const emplacement = gl.getAttribLocation(programme, nom);
    gl.enableVertexAttribArray(emplacement);
    gl.vertexAttribPointer(emplacement, taille, gl.FLOAT, false, 32, depart * 4);
    depart += taille;
  }

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.365, 0.616, 0.71, 1); // Même bleu que MER_PROFONDE.

  const reglages = {};
  for (const nom of ["oeil", "inclinaison", "ouverture", "centre"]) {
    reglages[nom] = gl.getUniformLocation(programme, nom);
  }
  return { gl, reglages, nombreIndices: filet.indices.length };
}

function compiler(gl, sorte, texte) {
  const partie = gl.createShader(sorte);
  gl.shaderSource(partie, texte);
  gl.compileShader(partie);
  return partie;
}

function construireFilet(altitude, territoires) {
  const cote = POINTS_PAR_COTE;
  const demiMondeX = Math.max(...territoires.map((lieu) => Math.abs(lieu.x))) + 1.1;
  const demiMondeZ = Math.max(...territoires.map((lieu) => Math.abs(lieu.z))) + 1.1;
  const pasX = (2 * demiMondeX) / (cote - 1);
  const pasZ = (2 * demiMondeZ) / (cote - 1);
  const teintes = territoires.map(calculerTeinte);

  const altitudes = new Float32Array(cote * cote);
  for (let ligne = 0; ligne < cote; ligne += 1) {
    for (let colonne = 0; colonne < cote; colonne += 1) {
      altitudes[ligne * cote + colonne] = altitude(colonne * pasX - demiMondeX, ligne * pasZ - demiMondeZ);
    }
  }

  const points = new Float32Array(cote * cote * 8);
  for (let ligne = 0; ligne < cote; ligne += 1) {
    for (let colonne = 0; colonne < cote; colonne += 1) {
      const rang = ligne * cote + colonne;
      const x = colonne * pasX - demiMondeX;
      const z = ligne * pasZ - demiMondeZ;
      const ouest = altitudes[ligne * cote + Math.max(colonne - 1, 0)];
      const est = altitudes[ligne * cote + Math.min(colonne + 1, cote - 1)];
      const nord = altitudes[Math.max(ligne - 1, 0) * cote + colonne];
      const sud = altitudes[Math.min(ligne + 1, cote - 1) * cote + colonne];
      points.set(
        [x, altitudes[rang], z, (est - ouest) / (2 * pasX), (sud - nord) / (2 * pasZ),
          ...melangerTeintes(x, z, territoires, teintes)],
        rang * 8,
      );
    }
  }

  return { points, indices: relierEnTriangles(cote) };
}

// Chaque carré du filet devient deux triangles.
function relierEnTriangles(cote) {
  const indices = new Uint32Array((cote - 1) * (cote - 1) * 6);
  let curseur = 0;
  for (let ligne = 0; ligne < cote - 1; ligne += 1) {
    for (let colonne = 0; colonne < cote - 1; colonne += 1) {
      const coin = ligne * cote + colonne;
      indices.set([coin, coin + cote, coin + 1, coin + 1, coin + cote, coin + cote + 1], curseur);
      curseur += 6;
    }
  }
  return indices;
}

// Un territoire sans projet reste pâle : il attend d'être exploré.
function calculerTeinte(territoire) {
  const paleur = territoire.nombreProjets > 0 ? 0 : 0.5;
  return [1, 3, 5].map((debut) => {
    const intensite = Number.parseInt(territoire.couleur.slice(debut, debut + 2), 16) / 255;
    return intensite + (0.94 - intensite) * paleur;
  });
}

function melangerTeintes(x, z, territoires, teintes) {
  const resultat = [0, 0, 0];
  let total = 0;
  territoires.forEach((territoire, rang) => {
    // Une forte puissance donne des frontières nettes, sans marche d'escalier.
    const influence = 1 / (0.02 + Math.hypot(x - territoire.x, z - territoire.z)) ** 9;
    total += influence;
    resultat.forEach((_, canal) => {
      resultat[canal] += teintes[rang][canal] * influence;
    });
  });
  return resultat.map((somme) => somme / total);
}

function ajusterResolution(zoneDeDessin, gl) {
  // Au-delà de 2, l'oeil ne voit plus la différence mais la batterie la sent.
  const densite = Math.min(devicePixelRatio, 2);
  const largeur = Math.round(zoneDeDessin.clientWidth * densite);
  const hauteur = Math.round(zoneDeDessin.clientHeight * densite);
  if (zoneDeDessin.width !== largeur || zoneDeDessin.height !== hauteur) {
    zoneDeDessin.width = largeur;
    zoneDeDessin.height = hauteur;
    gl.viewport(0, 0, largeur, hauteur);
  }
}
