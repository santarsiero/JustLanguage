// src/lib/stats.js
/**
 * Local stats store (frontend-only, v1).
 * Schema (per wordId):
 * { seen: number, correct: number, wrong: number, lastSeen: ISO string, streak: number }
 */
const KEY = "jl:stats:v1";

/** Safely parse JSON. */
function safeParse(json, fallback) {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

/** Read the entire stats map from localStorage. */
export function readStats() {
  if (typeof localStorage === "undefined") return {};
  const raw = localStorage.getItem(KEY);
  const data = safeParse(raw, {});
  return data && typeof data === "object" ? data : {};
}

/** Write the entire stats map to localStorage. */
export function writeStats(map) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(map || {}));
  } catch {
    // no-op
  }
}

/** Get (or create) a stat object for a wordId. */
export function getWordStat(stats, wordId) {
  if (!stats[wordId]) {
    stats[wordId] = {
      seen: 0,
      correct: 0,
      wrong: 0,
      lastSeen: null,
      streak: 0,
    };
  }
  return stats[wordId];
}

/**
 * Record a result for a word and persist.
 * @param {{ wordId: string, correct: boolean, now?: number }} param0
 * @returns {{ stats: object, stat: object }}
 */
export function recordResult({ wordId, correct, now = Date.now() }) {
  const stats = readStats();
  const stat = getWordStat(stats, wordId);
  stat.seen += 1;
  stat.lastSeen = new Date(now).toISOString();
  if (correct) {
    stat.correct += 1;
    stat.streak += 1;
  } else {
    stat.wrong += 1;
    stat.streak = 0;
  }
  writeStats(stats);
  return { stats, stat };
}

/**
 * Peek at a stat without mutation. Returns a default object if missing.
 * @param {string} wordId
 */
export function peek(wordId) {
  const stats = readStats();
  return { ...getWordStat(stats, wordId) };
}
