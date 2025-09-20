// src/lib/services/CatalogService.js

// Mock balls
const balls = [
  { id: "basics", name: "Basics", pct: 82 },
  { id: "verbs",  name: "Common Verbs", pct: 35 },
];

// Mock words (minimal bilingual shape)
const words = [
  { id: "w_aprender", es: "aprender", en: "to learn",   pos: "verb",   ballId: "verbs",  examples: ["Quiero aprender español."] },
  { id: "w_correr",   es: "correr",   en: "to run",     pos: "verb",   ballId: "verbs",  examples: ["Me gusta correr por las mañanas."] },
  { id: "w_hola",     es: "hola",     en: "hello",      pos: "interj", ballId: "basics", examples: ["Hola, ¿cómo estás?"] },
  { id: "w_gracias",  es: "gracias",  en: "thank you",  pos: "expr",   ballId: "basics", examples: ["Muchas gracias por tu ayuda."] },
];

export async function getBalls() {
  // later: fetch('/api/balls')
  return balls;
}

export async function getWords({ ballId, q } = {}) {
  // later: fetch(`/api/words?ballId=&q=`)
  let out = words;
  if (ballId) out = out.filter(w => w.ballId === ballId);
  if (q && q.trim()) {
    const t = q.trim().toLowerCase();
    out = out.filter(w => w.es.toLowerCase().includes(t) || w.en.toLowerCase().includes(t));
  }
  return out.sort((a, b) => a.es.localeCompare(b.es));
}

export async function getWord(wordId) {
  return words.find(w => w.id === wordId) || null;
}
