// src/hooks/useGameSettings.js
import { useCallback, useEffect, useMemo, useState } from "react";

const LS_KEY = "jl:gameSettings:v1";

export const DEFAULT_SETTINGS = Object.freeze({
  // Multi-selects:
  types: ["mc"],        // "mc" | "spell" | "fill" | "flash"
  languages: ["en"],    // "en" | "es"
  // Single-select:
  difficulty: "easy",   // "easy" | "medium" | "hard"
});

// ---- internal shared store (module singletons; no provider needed) ----
let current = readStored() || DEFAULT_SETTINGS;
const listeners = new Set();

function readStored() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      types: Array.isArray(parsed.types) ? parsed.types : DEFAULT_SETTINGS.types,
      languages: Array.isArray(parsed.languages) ? parsed.languages : DEFAULT_SETTINGS.languages,
      difficulty: parsed.difficulty || DEFAULT_SETTINGS.difficulty,
    };
  } catch {
    return null;
  }
}

function persist(next) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(next));
  } catch {}
}

function setShared(next) {
  current = next;
  persist(next);
  listeners.forEach((fn) => {
    try { fn(next); } catch {}
  });
}

// ---- the hook ----
export default function useGameSettings() {
  const [settings, setSettings] = useState(current);

  // Subscribe to in-memory store updates (same-tab)
  useEffect(() => {
    const sub = (next) => setSettings(next);
    listeners.add(sub);
    return () => listeners.delete(sub);
  }, []);

  // Sync from other tabs (optional)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LS_KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          setSettings(next);
          current = next;
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Apply semantics (normalize empty multi-selects to defaults)
  const applySettings = useCallback((draft) => {
    const normalized = {
      types: Array.isArray(draft?.types) && draft.types.length ? [...new Set(draft.types)] : DEFAULT_SETTINGS.types,
      languages: Array.isArray(draft?.languages) && draft.languages.length ? [...new Set(draft.languages)] : DEFAULT_SETTINGS.languages,
      difficulty: draft?.difficulty || DEFAULT_SETTINGS.difficulty,
    };
    setShared(normalized);
    return normalized; // return committed so callers can route immediately
  }, []);

  const resetToDefaults = useCallback(() => setShared(DEFAULT_SETTINGS), []);

  // Start a draft from the current committed settings
  const createDraft = useCallback(() => JSON.parse(JSON.stringify(current)), []);

  return useMemo(
    () => ({ settings, applySettings, resetToDefaults, createDraft, DEFAULT_SETTINGS }),
    [settings, applySettings, resetToDefaults, createDraft]
  );
}
