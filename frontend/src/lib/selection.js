// src/lib/selection.js
/**
 * Question selection utilities.
 * Keep this small and easy to test/swap when the backend arrives.
 */

import { getWordStat } from "./stats.js";

/** Simple LCG RNG for stable tie-breaking (no external deps). */
export function makeRng(seed = Date.now()) {
  // Numerical Recipes LCG
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return function rand() {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Compute a simple priority score for a candidate.
 * Higher score = more likely to be picked next.
 */
export function scoreCandidate(candidate, statsMap, now = Date.now()) {
  const stat = getWordStat(statsMap, candidate.id);
  let score = 0;

  // Favor unseen / under-practiced
  if (stat.seen === 0) score += 3;
  if (stat.wrong > stat.correct) score += 2;

  // Favor items not seen recently
  if (stat.lastSeen) {
    const hours = Math.max(0, (now - Date.parse(stat.lastSeen)) / 36e5);
    if (hours > 24) score += 1;
    if (hours > 72) score += 2;
  } else {
    score += 1; // never seen
  }

  // Nudge down highly streaked items
  if (stat.streak >= 3) score -= 2;

  // Keep within reasonable bounds
  return score;
}

/**
 * Pick the next candidate from a list using score + RNG for tie-break.
 * @param {Array<{id:string, answer:string, prompt:string, givenLang?:string, ballId?:string, ballName?:string}>} candidates
 * @param {object} statsMap
 * @param {number} seed
 */
export function pickNext(candidates, statsMap, seed = Date.now()) {
  if (!Array.isArray(candidates) || candidates.length === 0) return null;
  const rng = makeRng(seed);
  let best = null;
  let bestScore = -Infinity;

  for (const c of candidates) {
    const s = scoreCandidate(c, statsMap);
    // Random jitter for tie-break (±0.5)
    const jitter = (rng() - 0.5);
    const total = s + jitter;
    if (total > bestScore) {
      bestScore = total;
      best = c;
    }
  }
  return best;
}

/**
 * Build MC choices: include the correct answer + N distractors.
 * Falls back to sampling from all candidates if the current ball is too small.
 */
export function makeChoices(correct, candidates, n = 3, seed = Date.now()) {
  const rng = makeRng(seed);
  const pool = candidates
    .filter((c) => c.answer !== correct.answer && !!c.answer);

  const out = [correct.answer];
  // Sample unique distractors
  let i = 0;
  while (out.length < n + 1 && i < pool.length * 2) {
    const pick = pool[Math.floor(rng() * pool.length)];
    if (pick && !out.includes(pick.answer)) out.push(pick.answer);
    i++;
  }

  // If still short, pad with simple variations to avoid crashes
  while (out.length < n + 1) {
    out.push(correct.answer + " ");
  }

  // Shuffle results (Fisher–Yates)
  for (let j = out.length - 1; j > 0; j--) {
    const k = Math.floor(rng() * (j + 1));
    [out[j], out[k]] = [out[k], out[j]];
  }
  return out;
}
