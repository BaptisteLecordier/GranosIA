// ----- ÉTAT GLOBAL & DONNÉES -----

let motsNoyau = [];
let verbes = [];
let adverbes = [];
let connecteurs = [];
let adjectifs = [];
let noms = [];
let registers = {};

let chat;
let input;
let btn;

let isAnswering = false;
let autoScroll = true;
let thinkingMsg = null;
let dataLoaded = false;

// Chargement du JSON de données
async function loadData() {
  // données lexicales
  const res = await fetch("assets/data/granos-data.json");
  const data = await res.json();

  motsNoyau = data.motsNoyau || [];
  verbes = data.verbes || [];
  adverbes = data.adverbes || [];
  connecteurs = data.connecteurs || [];
  adjectifs = data.adjectifs || [];
  noms = data.noms || [];

  // registres (styles)
  try {
    const resReg = await fetch("assets/data/registers.json");
    registers = await resReg.json();
  } catch (e) {
    registers = {};
    console.warn("Impossible de charger registers.json :", e);
  }
}
