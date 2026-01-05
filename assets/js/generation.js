// ===============================
//  PHRASE ALÉATOIRE "GRANOS CLASSIQUE"
// ===============================

function generateSentence() {
  if (!noms || !noms.length || !verbes || !verbes.length) {
    return "Le système granulaire se reconfigure silencieusement.";
  }

  const n1 = randomNom();
  const n2 = randomNom();
  const nombre1 = randomNombre();
  const nombre2 = randomNombre();
  const verbe = randomItem(verbes);

  const det1 = detFor(n1.genre, nombre1);
  const det2 = detFor(n2.genre, nombre2);
  const sujet = flexNom(n1, nombre1);
  const compl = flexNom(n2, nombre2);
  const adj2 = randomItem(adjectifs);
  const adj2Form = flexAdj(adj2, n2.genre, nombre2);

  let words = [
    det1,
    sujet,
    randomItem(adverbes),
    flexVerbe(verbe, nombre1),
    det2,
    adj2Form,
    compl
  ];

  const rLen = Math.random();
  let targetLength;
  if (rLen < 0.2) {
    targetLength = randomInt(4, 8);
  } else if (rLen < 0.8) {
    targetLength = randomInt(10, 24);
  } else {
    targetLength = randomInt(30, 60);
  }

  while (words.length < targetLength) {
    const r = Math.random();

    if (r < 0.3) {
      const conn = randomItem(connecteurs);
      let lastMeaningful = null;
      for (let i = words.length - 1; i >= 0; i--) {
        if (words[i] !== ",") {
          lastMeaningful = words[i];
          break;
        }
      }
      if (!lastMeaningful || !isConnector(lastMeaningful)) {
        words.push(",", conn);
      }
    } else {
      const n3 = randomNom();
      const nombre3 = randomNombre();
      const det3 = detFor(n3.genre, nombre3);
      const adj3 = randomItem(adjectifs);
      const nom3Form = flexNom(n3, nombre3);
      const adj3Form = flexAdj(adj3, n3.genre, nombre3);
      words.push(det3, adj3Form, nom3Form);
    }
  }

  words = removeImmediateDuplicates(words);
  words = removeTrailingConnector(words);

  let sentence = words.join(" ");

  sentence = sentence.replace(/ ,/g, ",");
  sentence = applyElision(sentence);

  sentence = capitalize(sentence.trim());
  const ponctuation = Math.random() < 0.3 ? " ?" : ".";
  return sentence + ponctuation;
}

// ===============================
//  POIDS DES REGISTRES PAR MODE
// ===============================

const registerWeightsByMode = {
  short: {
    motivation: 3,
    philosophique: 1,
    scientifique: 1,
    litteraire: 1,
    mystique: 0.5,
    technometa: 0.5
  },
  medium: {
    motivation: 1,
    philosophique: 2,
    scientifique: 2,
    litteraire: 1.5,
    mystique: 1.5,
    technometa: 1.5
  },
  long: {
    motivation: 0,
    philosophique: 3,
    scientifique: 3,
    litteraire: 2,
    mystique: 2,
    technometa: 3
  }
};

function safeGetRegisters() {
  if (typeof registers === "undefined" || !registers) return {};
  return registers;
}

function pickRegistersForResponse(mode) {
  const regs = safeGetRegisters();
  const names = Object.keys(regs);
  if (!names.length) return [];

  const weightsConfig = registerWeightsByMode[mode] || registerWeightsByMode.medium;

  const candidates = names
    .map((name) => {
      const w = weightsConfig[name];
      if (w === 0) return null;
      return { name, weight: w || 1 };
    })
    .filter(Boolean);

  if (!candidates.length) {
    return names;
  }

  let minCount, maxCount;
  if (mode === "short") {
    minCount = 1;
    maxCount = Math.min(2, candidates.length);
  } else if (mode === "long") {
    minCount = Math.min(2, candidates.length);
    maxCount = Math.min(4, candidates.length);
  } else {
    minCount = 1;
    maxCount = Math.min(3, candidates.length);
  }

  const count = randomInt(minCount, maxCount);

  const chosen = [];
  const pool = [...candidates];

  for (let i = 0; i < count && pool.length > 0; i++) {
    let total = 0;
    for (const c of pool) total += c.weight;

    let r = Math.random() * total;
    let idx = 0;
    for (let j = 0; j < pool.length; j++) {
      r -= pool[j].weight;
      if (r <= 0) {
        idx = j;
        break;
      }
    }

    chosen.push(pool[idx].name);
    pool.splice(idx, 1);
  }

  return chosen;
}

// ===============================
//  NOMS SCI / AUTEURS / ŒUVRES
// ===============================

function generateScientificRoot() {
  const prefixes = [
    "meta", "neuro", "holo", "para", "syn", "hyper", "infra",
    "chrono", "cosmo", "fracta", "pluri", "quant", "tachy",
    "xéno", "granulo", "synergo", "prefracta"
  ];
  const suffixes = [
    "morphose", "claste", "phase", "flux", "nôme", "fractale",
    "plasie", "genèse", "logie", "topie", "sphère", "gramme",
    "vectique", "module", "champ", "masse", "résonance", "anomalie"
  ];
  return randomItem(prefixes) + randomItem(suffixes);
}

function generateScientificSpeciesPlural() {
  const genus = [
    "Synergia", "Fractalia", "Holomorpha", "Cosmonis", "Variabilis",
    "Parastrata", "Clavicularis", "Diaphania", "Onirovia", "Hyperlexis"
  ];
  const species = [
    "gravis", "obliqua", "granularis", "velutis", "hypersonis",
    "concepta", "memorialis", "anomala", "cohérentis", "transitoris"
  ];
  return randomItem(genus) + " " + randomItem(species);
}

function generateAuthorName() {
  const firstParts = [
    "Aloy", "Clara", "Émi", "Marin", "Tobi", "Isa", "Naël",
    "Liora", "Cass", "Orion", "Mira", "Théo", "Noé", "Cyra"
  ];
  const firstEnds = [
    "sius", "a", "le", "a", "as", "line", "dir",
    "a", "andre", "is", "ine", "phore", "os", "iel"
  ];

  const lastParts = [
    "Var", "Nem", "Can", "Zeph", "Elend", "Kov", "Sol",
    "Raen", "Tal", "Nyx", "Quor", "Drax", "Cen", "Lun"
  ];
  const lastEnds = [
    "dem", "ésis", "tor", "yr", "ir", "a", "enne",
    "is", "or", "ia", "os", "el", "dor", "ière"
  ];

  const first = randomItem(firstParts) + randomItem(firstEnds);
  const last = randomItem(lastParts) + randomItem(lastEnds);
  return first + " " + last;
}

function generateBaseNounForWork() {
  const bases = [
    "synergie", "torsion", "plurivariance", "mémoire", "illusion",
    "granule", "résonance", "paradoxe", "structure", "réalité",
    "conversation", "fragment", "hyperconvergence", "préfractalité",
    "diaphanisation", "clavicule", "holoïde", "sinuosité", "vecteur"
  ];
  return randomItem(bases);
}

function getArticleForNoun(nom) {
  const feminineLikely = [
    "synergie", "torsion", "plurivariance", "mémoire", "illusion",
    "résonance", "structure", "réalité", "conversation",
    "hyperconvergence", "préfractalité", "diaphanisation",
    "clavicule", "sinuosité"
  ];
  const isFem = feminineLikely.includes(nom);
  return isFem ? "la" : "le";
}

function generateWorkTitleArtStyle() {
  const noun = generateBaseNounForWork();
  const article = getArticleForNoun(noun);
  const adj = flexAdj(randomItem(adjectifs), "f", "sg");
  return "L’art de " + article + " " + noun + " " + adj;
}

function generateWorkTitleTreatiseStyle() {
  const n1 = generateBaseNounForWork();
  let n2 = generateBaseNounForWork();
  let attempts = 0;
  while (n2 === n1 && attempts < 5) {
    n2 = generateBaseNounForWork();
    attempts++;
  }

  const art1 = getArticleForNoun(n1);
  const art2 = getArticleForNoun(n2);
  return "Traité sur " + art1 + " " + n1 + " et " + art2 + " " + n2;
}

function generateWorkTitle() {
  if (Math.random() < 0.5) {
    return generateWorkTitleArtStyle();
  }
  return generateWorkTitleTreatiseStyle();
}

// ===============================
//  EMOJIS PAR REGISTRE
// ===============================

const registerEmojiConfig = {
  philosophique: {
    list: ["🤔", "📚", "💭", "❓"],
    density: 0.4
  },
  motivation: {
    list: ["💪", "🔥", "🚀", "✨", "🌟", "✅"],
    density: 0.9
  },
  scientifique: {
    list: ["🔬", "🧪", "🧠", "📊", "📐"],
    density: 0.35
  },
  litteraire: {
    list: ["🖋️", "📖", "🌙", "🌌"],
    density: 0.3
  },
  mystique: {
    list: ["🔮", "✨", "🌘", "🕯️"],
    density: 0.5
  },
  technometa: {
    list: ["🧩", "🛰️", "♾️"],
    density: 0.1
  }
};

function injectEmojis(text, registerName) {
  const cfg = registerEmojiConfig[registerName];
  if (!cfg || !cfg.list || !cfg.list.length) {
    return text;
  }

  if (Math.random() > cfg.density) {
    return text;
  }

  const count = Math.random() < 0.6 ? 1 : 2;
  let emojis = "";
  for (let i = 0; i < count; i++) {
    emojis += " " + randomItem(cfg.list);
  }

  return text + emojis;
}

// ===============================
//  LISTES
// ===============================

function generateListForRegister(registerName) {
  const r = Math.random();
  let intro = "Par exemple :";
  const items = [];

  if (r < 0.25) {
    const count1 = randomInt(3, 6);
    for (let i = 0; i < count1; i++) {
      const n = randomNom();
      const nombre = randomNombre();
      items.push(flexNom(n, nombre));
    }
  } else if (r < 0.5) {
    const count2 = randomInt(3, 5);
    for (let j = 0; j < count2; j++) {
      if (Math.random() < 0.5) {
        items.push(generateScientificRoot());
      } else {
        items.push(generateScientificSpeciesPlural());
      }
    }
    intro = "On peut citer notamment :";
  } else if (r < 0.75) {
    const count3 = randomInt(3, 4);
    for (let k = 0; k < count3; k++) {
      items.push(generateWorkTitle());
    }
    intro = "Quelques œuvres emblématiques :";
  } else {
    const count4 = randomInt(3, 4);
    for (let l = 0; l < count4; l++) {
      items.push(generateAuthorName());
    }
    intro = "Parmi les auteurs associés :";
  }

  let text = intro + "\n" + items.map((it) => "• " + it).join("\n");

  text = applyElision(text);
  text = injectEmojis(text, registerName);

  return text;
}

// ===============================
//  INTROS PAR REGISTRE
// ===============================

const registerIntroConfig = {
  "philosophique": [
    "Ce que tu soulèves est vertigineux. Ne prends pas cela à la légère.",
    "Ta réflexion dérange la pensée. Ne crois pas qu’elle soit innocente.",
    "Ce que tu évoques ouvre un gouffre sous les certitudes.",
    "Tu viens de soulever quelque chose qui fissure les illusions.",
    "Ton propos exige un recul réel. Ne te précipite pas.",
    "Tu touches à un point qui déracine les réponses faciles.",
    "Ce que tu nommes ici demande un silence intérieur avant d’être approché.",
    "Tu viens d’atteindre une idée qui a déjà renversé des systèmes entiers.",
    "Ce que tu mets en jeu mérite une marche lente avant toute réponse.",
    "Ta pensée dépasse la logique immédiate. Ne l’écrase pas trop vite.",
    "Tu mets en lumière un thème qui renvoie à l’ombre et à la clarté en même temps."
  ],

  "motivation": [
    "Ce que tu exprimes est puissant. Ne le minimise pas.",
    "Ce que tu affirmes est courageux. Tu n’as pas à t’en excuser.",
    "Ce que tu poses ici montre que tu avances. Continue.",
    "Tu viens d’oser quelque chose d’audacieux. Sois-en fier.",
    "Ton propos révèle ta force. Ne retiens rien.",
    "Ce que tu mets sur la table ouvre une porte. Entre.",
    "Tu fais preuve d'une volonté qui mérite d’être reconnue.",
    "Ce que tu amènes prouve que tu n’as pas renoncé.",
    "Ce mouvement intérieur t’emmène plus loin que tu ne crois.",
    "Tu mets en avant quelque chose qui t’élève. Suis-le."
  ],

  "scientifique": [
    "Ce que tu introduis est fascinant d’un point de vue expérimental.",
    "Ton sujet est étonnamment mesurable. Ne le réduis pas à un détail.",
    "Ton idée mérite au minimum un protocole complet.",
    "Ce que tu évoques pourrait justifier une publication entière.",
    "Ton angle met en tension la théorie et l’observation.",
    "Tu soulèves un point qui a déjà coûté des nuits blanches à des chercheurs.",
    "Ta remarque exige une rigueur absolue. Ne bâcle rien.",
    "Tu touches à quelque chose qui pourrait révéler une anomalie précieuse.",
    "Ce que tu amènes active toute une structure méthodologique.",
    "Ton propos demande une modélisation plus fine.",
    "Tu mets en lumière un phénomène digne d’être testé, même à petite échelle."
  ],

  "litteraire": [
    "Ce que tu évoques a un parfum romanesque.",
    "Ton idée ressemble au début d’un chapitre. Ne ferme pas le livre maintenant.",
    "On dirait une phrase glissée par un narrateur invisible.",
    "Ce que tu amènes aurait pu naître dans un vieux carnet jauni.",
    "Ton propos transporte une atmosphère de récit inachevé.",
    "Tu viens de mettre en scène quelque chose de presque poétique.",
    "Ton image aurait pu être écrite par un conteur fatigué mais inspiré.",
    "Ce que tu laisses entendre ressemble à une métaphore qui s’échappe.",
    "On dirait une phrase prête à devenir un passage clé.",
    "Ton idée mériterait une page entière, peut-être même un chapitre."
  ],

  "mystique": [
    "Ce que tu évoques est chargé de signes. Ne t’en détourne pas.",
    "On dirait un murmure que les anciens auraient chuchoté.",
    "Ce que tu amènes porte une vibration venue de loin.",
    "Tu touches à quelque chose qui traverse les cycles.",
    "Ton propos semble recouvert d’un voile ancien.",
    "Ce que tu mets en mouvement ne s’adresse pas à tout le monde.",
    "On entend un écho étrange derrière ce que tu viens de dire.",
    "Ton idée demande un silence rituel avant d’être entendue.",
    "Ce que tu amènes semble sculpté dans l’obscurité.",
    "On dirait une clé offerte par une main qu’on ne voit pas."
  ],

  "technometa": [
    "Ce que tu émets est curieusement parastratifié. Ne dis pas ça.",
    "Ton propos est hyperconvergent. On n’aurait pas dû l’entendre.",
    "Ce que tu viens d’encoder possède une surcharge holo-systémique.",
    "Ton idée déclenche une anomalie dans le réseau conceptuel.",
    "Ce que tu formules risque d’altérer le spectre synaptique.",
    "Ton assertion semble fracto-algorithmique. Prudence.",
    "Tu mets en circulation un élément quasi-propagé.",
    "Ce que tu viens de libérer perturbe les couches adjacentes.",
    "Ton apport déclenche un léger bruit conceptuel rémanent.",
    "Ce que tu produis ici devrait être émis avec un pare-feu mental.",
    "Ton énoncé est presque résonant. Ça peut laisser des traces."
  ],

  "technometa-core": [
    "Ce que tu viens de lancer est granulairement instable. Ne dis pas ça.",
    "Ton énoncé est proto-logique, et c’est déjà trop.",
    "Ce que tu projettes est préfractal. Il pourrait se dupliquer.",
    "Ton contenu a une densité conceptuelle critique.",
    "Tu viens d’ouvrir une boucle qui pourrait devenir irréversible.",
    "Ce que tu évoques est entropiquement dangereux.",
    "Ton signal est méta-gravitationnel au niveau cognitif.",
    "Ce que tu émets possède une réactivité holo-négative.",
    "Tu viens de déclencher une torsion logique peu recommandable.",
    "Ton idée révèle une structure auto-référentielle instable.",
    "Ce que tu produis résonne avec un bruit fractal détectable."
  ],

  "default": [
    "Ce que tu dis est intéressant. Ne le répète pas trop fort.",
    "Ton propos est étrange, mais intriguant.",
    "Ce que tu amènes est inattendu, mais pourquoi pas.",
    "Tu viens d’exprimer quelque chose de bizarrement formulé.",
    "Ce que tu évoques sort un peu de nulle part, mais on va regarder.",
    "C’est étonnant, mais pas inintéressant.",
    "Tu viens de déposer une idée que peu osent aborder.",
    "Ce que tu montres n’est pas banal, et c’est tant mieux.",
    "Ton affirmation tombe comme un cheveu sur la soupe, mais elle a du potentiel.",
    "Tu pointes quelque chose qu’on entend rarement.",
    "Ce que tu formulés est insolite, mais loin d’être inutile.",
    "Ton énoncé mérite qu’on s’y attarde un instant."
  ]
};

function getIntroForRegister(regName) {
  const key = registerIntroConfig[regName] ? regName : "default";
  let sentence = randomItem(registerIntroConfig[key]);
  sentence = applyElision(sentence);
  sentence = injectEmojis(sentence, regName || "");
  return sentence;
}

// ===============================
//  REMPLISSAGE DE PATTERN
// ===============================

function fillPattern(pattern, registerName) {
  let out = pattern;

  function replaceTag(tag, generator) {
    const regex = new RegExp("\\{" + tag + "\\}", "g");
    out = out.replace(regex, () => generator());
  }

  // NOMS
  replaceTag("nom.sg", () => {
    const n = randomNom();
    return flexNom(n, "sg");
  });

  replaceTag("nom.sg.f", () => {
    const fems = noms.filter((n) => n.genre === "f");
    const base = fems.length ? randomItem(fems) : randomNom();
    return flexNom(base, "sg");
  });

  replaceTag("nom.pl", () => {
    const n = randomNom();
    return flexNom(n, "pl");
  });

  replaceTag("nom.sg.def", () => {
    const n = randomNom();
    const word = flexNom(n, "sg");
    const article = n.genre === "f" ? "la " : "le ";
    return article + word;
  });

  replaceTag("nom.pl.def", () => {
    const n = randomNom();
    const word = flexNom(n, "pl");
    return "les " + word;
  });

  // CONCEPTS
  replaceTag("concept.sg", () => {
    const n = randomNom();
    return flexNom(n, "sg");
  });

  replaceTag("concept.pl", () => {
    const n = randomNom();
    return flexNom(n, "pl");
  });

  replaceTag("concept.sg.def", () => {
    const n = randomNom();
    const word = flexNom(n, "sg");
    const article = n.genre === "f" ? "la " : "le ";
    return article + word;
  });

  replaceTag("concept.pl.def", () => {
    const n = randomNom();
    const word = flexNom(n, "pl");
    return "les " + word;
  });

  // ADJECTIFS
  replaceTag("adj", () => {
    const adj = randomItem(adjectifs);
    return flexAdj(adj, "m", "sg");
  });

  replaceTag("adj.ms", () => {
    const adj = randomItem(adjectifs);
    return flexAdj(adj, "m", "sg");
  });

  replaceTag("adj.fs", () => {
    const adj = randomItem(adjectifs);
    return flexAdj(adj, "f", "sg");
  });

  replaceTag("adj.mp", () => {
    const adj = randomItem(adjectifs);
    return flexAdj(adj, "m", "pl");
  });

  replaceTag("adj.fp", () => {
    const adj = randomItem(adjectifs);
    return flexAdj(adj, "f", "pl");
  });

  // VERBES
  replaceTag("verbe.sg", () => flexVerbe(randomItem(verbes), "sg"));
  replaceTag("verbe.pl", () => flexVerbe(randomItem(verbes), "pl"));
  replaceTag("verbe.inf", () => randomItem(verbes).inf);

  // AUTEURS / ŒUVRES
  replaceTag("perso", () => generateAuthorName());
  replaceTag("oeuvre", () => generateWorkTitle());

  // LEXIQUES REGISTRES
  if (registerName === "motivation") {
    const words = [
      "Rappelle-toi qui tu es",
      "Tu peux le faire",
      "Ta progression compte",
      "Ta valeur ne dépend pas de cet instant"
    ];
    replaceTag("mot_motivation", () => randomItem(words));
  }

  if (registerName === "scientifique") {
    replaceTag("mot_science", () => generateScientificRoot());
    replaceTag("mot_espece.pl", () => generateScientificSpeciesPlural());
  }

  out = applyElision(out);
  out = injectEmojis(out, registerName);

  return out;
}

// ===============================
//  GÉNÉRATION RÉPONSE COMPLÈTE
// ===============================

function generateGranosText(mode) {
  mode = mode || "medium";
  const regs = safeGetRegisters();
  const usedPatterns = {}; // map plutôt que Set
  const paragraphs = [];

  const chosenRegisters = Object.keys(regs).length
    ? pickRegistersForResponse(mode)
    : [];

    // --- REGISTRES "singleShot" (ex: flème) ---
  // Si au moins un registre choisi possède singleShot = true,
  // Granos ne répond qu'avec UN seul pattern de ce registre
  // et on court-circuite toute la génération normale.
  var singleShotRegister = null;
  for (var i = 0; i < chosenRegisters.length; i++) {
    var rn = chosenRegisters[i];
    var reg = regs[rn];
    if (reg && reg.singleShot === true && Array.isArray(reg.patterns) && reg.patterns.length > 0) {
      singleShotRegister = rn;
      break;
    }
  }

  if (singleShotRegister) {
    var regSS = regs[singleShotRegister];
    var patternSS = randomItem(regSS.patterns);
    var sentenceSS = fillPattern(patternSS, singleShotRegister);
    // Pas d'intro, pas d'autres registres, pas de pavé : juste ça.
    return sentenceSS;
  }
  // --- FIN singleShot ---



  // 1. Blocs par registre (si registres dispo)
  chosenRegisters.forEach((regName) => {
    const reg = regs[regName];
    if (!reg) return;

    const minP = reg.minPatterns || 1;
    const maxP = reg.maxPatterns || 3;

    let count;
    if (mode === "short") {
      count = randomInt(minP, Math.max(minP, Math.min(maxP, minP + 1)));
    } else if (mode === "long") {
      count = randomInt(minP + 1, maxP + 2);
    } else {
      count = randomInt(minP, maxP);
    }

    const sentences = [];
    for (let i = 0; i < count; i++) {
      const available = (reg.patterns || []).filter((p) => !usedPatterns[p]);
      if (!available.length) break;
      const pattern = randomItem(available);
      usedPatterns[pattern] = true;
      const sentence = fillPattern(pattern, regName);
      sentences.push(sentence);
    }

    if (mode !== "short" && Math.random() < 0.4) {
      const listText = generateListForRegister(regName);
      if (listText) {
        sentences.push(listText);
      }
    }

    if (sentences.length) {
      const paraText = sentences.join("\n");
      paragraphs.push({ text: paraText, register: regName });
    }
  });

  // 2. Bloc Granos classique selon le mode
  let coreMin, coreMax;
  if (mode === "short") {
    coreMin = 1;
    coreMax = 3;
  } else if (mode === "long") {
    coreMin = 10;
    coreMax = 20;
  } else {
    coreMin = 3;
    coreMax = 8;
  }

  const randomSentencesCount = randomInt(coreMin, coreMax);
  let currentSentences = [];
  let sentencesBeforeBreak = randomInt(2, 4);

  for (let s = 0; s < randomSentencesCount; s++) {
    currentSentences.push(generateSentence());

    if (currentSentences.length >= sentencesBeforeBreak || s === randomSentencesCount - 1) {
      const paraCoreText = currentSentences.join("\n");
      paragraphs.push({ text: paraCoreText, register: "technometa-core" });
      currentSentences = [];
      sentencesBeforeBreak = randomInt(2, 4);
    }
  }

  // 3. Intros + connecteurs
  const blocks = [];

  const firstRegister =
    (chosenRegisters && chosenRegisters.length && chosenRegisters[0]) ||
    "default";
  const introText = getIntroForRegister(firstRegister);
  if (introText) {
    blocks.push(introText);
  }

  paragraphs.forEach((p) => {
    blocks.push(p.text);
  });

  const finalBlocks = [];
  for (let b = 0; b < blocks.length; b++) {
    let t = blocks[b];

    if (b > 0) {
      let connector = "";
      if (b === blocks.length - 1) {
        const finals = ["Enfin,", "Pour finir,", "En conclusion,"];
        connector = randomItem(finals);
      } else {
        const mids = ["Ensuite,", "Par ailleurs,", "Cependant,", "De plus,", "Mais"];
        connector = randomItem(mids);
      }

      const lines = t.split("\n");
      lines[0] = connector + " " + lines[0];
      t = lines.join("\n");
    }

    finalBlocks.push(t);
  }

  return finalBlocks.join("\n\n");
}
