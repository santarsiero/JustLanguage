// src/lib/api.js
/**
 * Optional thin data layer for v1.
 * If you store mock words in localStorage under "jl:words",
 * these helpers give you typed access.
 */
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function readLocalWords() {
    if (typeof localStorage === "undefined") return [];
    try {
      const raw = localStorage.getItem("jl:words");
      const list = JSON.parse(raw || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }
  
  export async function getWordsForBall(ballId) {
    const all = readLocalWords();
    return all.filter((w) => !ballId || w.ballId === ballId);
  }
  
  export async function getAllWords() {
    return readLocalWords();
  }
  
  export async function apiFetch(path, options = {}) {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`API ${res.status}: ${text || res.statusText}`);
    }
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  