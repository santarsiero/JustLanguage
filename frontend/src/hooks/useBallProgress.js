// src/hooks/useBallProgress.js
// Replace this stub with real data (from API, context, or Redux) later.
const MOCK = {
    "basics-1": { name: "Basics 1", progress: 0.42 },
    "verbs-1":  { name: "Verbs 1",  progress: 0.67 },
    "level-3":  { name: "Level 3",  progress: 0.40 },
  };
  
  export default function useBallProgress(ballId) {
    const entry = MOCK[ballId] ?? { name: "Unknown", progress: 0 };
    return { ballName: entry.name, progress: entry.progress };
  }
  