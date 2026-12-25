/*
  RÔLE    : résumer un texte en une empreinte unique (méthode SHA-256).
  REÇOIT  : un texte.
  PRODUIT : 64 caractères, ou null si le navigateur ne sait pas la calculer.

  Une virgule changée donne une empreinte totalement différente. Elle révèle
  une modification, mais ne prouve pas que le texte dit vrai.
*/
export async function calculerEmpreinte(texte) {
  // Les navigateurs réservent ce calcul aux pages sûres : https ou 127.0.0.1.
  if (!globalThis.crypto?.subtle) {
    return null;
  }

  const octetsDuTexte = new TextEncoder().encode(texte);
  const resultat = await crypto.subtle.digest("SHA-256", octetsDuTexte);
  return Array.from(new Uint8Array(resultat))
    .map((octet) => octet.toString(16).padStart(2, "0"))
    .join("");
}
