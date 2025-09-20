// Reads from jl:answers_mock and surfaces low-accuracy words (UI-only).
const LS_KEY = "jl:answers_mock";

export async function getStruggleWords({ minAttempts = 2, maxItems = 20 } = {}) {
  const raw = localStorage.getItem(LS_KEY);
  const arr = raw ? JSON.parse(raw) : [];

  // Group by displayed word (since mock answers don’t include a stable wordId yet)
  const map = new Map();
  for (const a of arr) {
    const w = a.word || a.given || a.translated || null;
    if (!w) continue;
    const rec = map.get(w) || { word: w, attempts: 0, correct: 0, lang: a.givenLang };
    rec.attempts += 1;
    if (a.correct) rec.correct += 1;
    map.set(w, rec);
  }

  // Compute accuracy and filter
  const list = [...map.values()]
    .map(r => ({ ...r, accuracy: r.attempts ? Math.round((r.correct / r.attempts) * 100) : 0 }))
    .filter(r => r.attempts >= minAttempts && r.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, maxItems);

  return list;
}
