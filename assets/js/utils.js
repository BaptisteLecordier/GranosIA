// ----- UTILITAIRES GÉNÉRAUX -----

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function randomNom() {
  return randomItem(noms);
}

function randomNombre() {
  return Math.random() < 0.7 ? "sg" : "pl";
}

// ----- CONNECTEURS & FILTRES -----

function isConnector(token) {
  return connecteurs.includes(token);
}

// Virer les répétitions immédiates : "infini infini" -> "infini"
function removeImmediateDuplicates(words) {
  const cleaned = [];
  for (const w of words) {
    if (cleaned.length === 0 || cleaned[cleaned.length - 1] !== w) {
      cleaned.push(w);
    }
  }
  return cleaned;
}

// Éviter que la phrase se termine par un connecteur : "... alors que."
function removeTrailingConnector(words) {
  if (!words.length) return words;

  let i = words.length - 1;
  while (i >= 0 && words[i] === "") i--;

  if (i < 0) return words;

  const last = words[i];
  if (isConnector(last)) {
    if (i > 0 && words[i - 1] === ",") {
      return words.slice(0, i - 1);
    }
    return words.slice(0, i);
  }

  return words;
}

// ----- ÉLISION -----
// le/la -> l’, ce -> cet, que -> qu’ devant voyelle ou h

function applyElision(sentence) {
  let s = sentence;

  // le / la -> l’
  s = s.replace(
    /\b(le|la)\s+([aeiouyhâêîôûéèëïüœàùæAEIOUYH])/g,
    "l’$2"
  );

  // ce -> cet
  s = s.replace(
    /\bce\s+([aeiouyhâêîôûéèëïüœàùæAEIOUYH])/gi,
    "cet $1"
  );

  // que -> qu’
  s = s.replace(
    /\bque\s+([aeiouyhâêîôûéèëïüœàùæAEIOUYH])/gi,
    "qu’$1"
  );

  return s;
}
