// src/hooks/useNextQuestion.js
import * as React from "react";
import { readStats, recordResult } from "../lib/stats.js";
import { pickNext, makeChoices, makeRng } from "../lib/selection.js";

/**
 * useNextQuestion — central question selection for all game types.
 *
 * @param {{
 *   type: "mc"|"spell"|"fill"|"flash",
 *   ballId?: string,
 *   words?: Array<{ id:string, prompt:string, answer:string, givenLang?:string, ballId?:string, ballName?:string }>,
 *   provider?: (opts:{ ballId?:string, type:string }) => Promise<Array<...>>,
 *   seed?: number
 * }} options
 *
 * Returns:
 * {
 *   question,          // normalized question (or null if none)
 *   choices,           // MC-only: string[] including correct answer (shuffled)
 *   meta,              // { index, total, ballId, ballName }
 *   next,              // () => void, advance to next selection
 *   commitResult,      // ({ correct:boolean, timeMs?:number, reveals?:number }) => void
 *   reload,            // (newWords?:Array) => void, replace candidates
 * }
 */
export default function useNextQuestion(options) {
  const {
    type,
    ballId,
    words: initialWords,
    provider,
    seed,
  } = options || {};

  const sessionSeedRef = React.useRef(
    typeof seed === "number" ? seed : Date.now()
  );
  const rng = React.useMemo(() => makeRng(sessionSeedRef.current), []);

  const [candidates, setCandidates] = React.useState(() => initialWords || []);
  const [index, setIndex] = React.useState(0);
  const [current, setCurrent] = React.useState(null);

  // load from provider if not given an explicit word list
  React.useEffect(() => {
    let alive = true;
    async function load() {
      if (Array.isArray(initialWords) && initialWords.length > 0) {
        if (!alive) return;
        setCandidates(filterByBall(initialWords, ballId));
        return;
      }
      if (typeof provider === "function") {
        try {
          const data = await provider({ ballId, type });
          if (!alive) return;
          setCandidates(filterByBall(data || [], ballId));
        } catch {
          if (!alive) return;
          setCandidates([]);
        }
      } else {
        // fallback: try localStorage "jl:words"
        const fallback = safeGetLocalWords();
        setCandidates(filterByBall(fallback, ballId));
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, [initialWords, provider, ballId, type]);

  // compute the next question when candidates change or index bumps
  React.useEffect(() => {
    if (!Array.isArray(candidates) || candidates.length === 0) {
      setCurrent(null);
      return;
    }
    const stats = readStats();
    const pick = pickNext(candidates, stats, sessionSeedRef.current + index);
    setCurrent(pick || null);
  }, [candidates, index]);

  const meta = React.useMemo(() => {
    const total = candidates.length || 0;
    const bId = current?.ballId ?? ballId ?? null;
    const bName = current?.ballName ?? null;
    return { index, total, ballId: bId, ballName: bName };
  }, [candidates.length, index, current, ballId]);

  const choices = React.useMemo(() => {
    if (!current || type !== "mc") return null;
    return makeChoices(current, candidates, 3, sessionSeedRef.current + index);
  }, [current, candidates, type, index]);

  const next = React.useCallback(() => {
    if (!Array.isArray(candidates) || candidates.length === 0) return;
    // Advance index; simple wrap to keep going for v1
    setIndex((i) => (i + 1) % Math.max(1, candidates.length));
  }, [candidates]);

  const commitResult = React.useCallback(
    ({ correct, timeMs, reveals }) => {
      if (!current?.id) return;
      // Persist basic per-word stat
      recordResult({ wordId: current.id, correct });
      // You can optionally emit analytics here later.
      // timeMs & reveals are accepted but unused in v1.
    },
    [current]
  );

  const reload = React.useCallback((newWords) => {
    if (Array.isArray(newWords)) {
      setCandidates(filterByBall(newWords, ballId));
      setIndex(0);
      return;
    }
    // Trigger a refresh from the provider/localStorage fallback
    if (typeof provider === "function") {
      provider({ ballId, type })
        .then((data) => setCandidates(filterByBall(data || [], ballId)))
        .catch(() => setCandidates([]));
    } else {
      setCandidates(filterByBall(safeGetLocalWords(), ballId));
    }
    setIndex(0);
  }, [provider, ballId, type]);

  return { question: current, choices, meta, next, commitResult, reload };
}

/** Helpers */
function filterByBall(arr, ballId) {
  if (!ballId) return arr || [];
  return (arr || []).filter((w) => w.ballId === ballId);
}

function safeGetLocalWords() {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem("jl:words");
    const list = JSON.parse(raw || "[]");
    // Expect objects: { id, prompt, answer, givenLang?, ballId?, ballName? }
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
