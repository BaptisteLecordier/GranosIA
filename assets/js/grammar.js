// ----- DÉTERMINANTS -----

const detMascSg = ["le", "un", "ce"];
const detFemSg = ["la", "une", "cette"];
const detPlur = ["les", "des", "ces"];

function detFor(genre, nombre) {
  if (nombre === "pl") return randomItem(detPlur);
  if (genre === "f") return randomItem(detFemSg);
  return randomItem(detMascSg);
}

// ----- NOMS -----

function flexNom(nom, nombre) {
  if (nombre === "sg") return nom.mot;
  if (nom.pluriel) return nom.pluriel;
  if (nom.mot.endsWith("s")) return nom.mot;
  return nom.mot + "s";
}

// ----- ADJECTIFS -----
// exceptions : { ms, mp, fs, fp } – seules les formes nécessaires sont définies

function flexAdj(adj, genre, nombre) {
  const key = (genre === "f" ? "f" : "m") + (nombre === "pl" ? "p" : "s");

  if (adj.exceptions && adj.exceptions[key]) {
    return adj.exceptions[key];
  }

  let word = adj.base;

  if (genre === "f" && !word.endsWith("e")) {
    word += "e";
  }

  if (nombre === "pl" && !word.endsWith("s")) {
    word += "s";
  }

  return word;
}

// ----- CONJUGAISON PAR GROUPE -----

function conj1stGroup(inf, nombre) {
  const radical = inf.slice(0, -2); // -er
  if (nombre === "pl") return radical + "ent";
  return radical + "e";
}

function conj2ndGroup(inf, nombre) {
  const radical = inf.slice(0, -2); // -ir
  if (nombre === "pl") return radical + "issent";
  return radical + "it";
}

function conj3ReSimple(inf, nombre) {
  const radical = inf.slice(0, -2); // -re
  if (nombre === "pl") return radical + "ent";
  return radical;
}

function conj3IrPartir(inf, nombre) {
  const base = inf.slice(0, -3); // enlève "tir"
  if (nombre === "pl") return base + "tent";
  return base + "t";
}

function flexVerbe(verbe, nombreSujet) {
  if (verbe.group === "irreg" && verbe.sg && verbe.pl) {
    return nombreSujet === "pl" ? verbe.pl : verbe.sg;
  }

  switch (verbe.group) {
    case "1":
      return conj1stGroup(verbe.inf, nombreSujet);
    case "2":
      return conj2ndGroup(verbe.inf, nombreSujet);
    case "3-re-simple":
      return conj3ReSimple(verbe.inf, nombreSujet);
    case "3-ir-partir":
      return conj3IrPartir(verbe.inf, nombreSujet);
    default:
      return verbe.inf;
  }
}
