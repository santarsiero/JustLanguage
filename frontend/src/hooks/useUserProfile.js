import React from "react";

const LS_KEY = "jl:userProfile:v1";

const DEFAULTS = {
  username: "Guest",
  level: 3,
  xp: 1200,          // placeholder; you can wire this to real XP later
  streak: 4,         // placeholder; we also auto-refresh from answers (see effect)
  uiLanguage: "en",  // "en" | "es" (UI language preference)
  dailyGoal: 10      // minutes/questions per day – purely cosmetic for now
};

function readProfile() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

function writeProfile(next) {
  localStorage.setItem(LS_KEY, JSON.stringify(next));
}

export function useUserProfile() {
  const [profile, setProfile] = React.useState(readProfile);

  // Optional: refresh streak from mock answers if present
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("jl:answers_mock");
      if (!raw) return;
      const arr = JSON.parse(raw);
      // Count unique days with any answer over the last N days to simulate a streak
      const days = new Set(
        arr.map((a) => new Date(a.ts || a.time || Date.now()).toDateString())
      );
      if (days.size && days.size !== profile.streak) {
        const updated = { ...profile, streak: days.size };
        setProfile(updated);
        writeProfile(updated);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  const updateProfile = (patch) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    writeProfile(next);
  };

  const setUiLanguage = (lang) => {
    if (lang !== "en" && lang !== "es") return;
    updateProfile({ uiLanguage: lang });
  };

  const resetProfile = () => {
    setProfile({ ...DEFAULTS });
    writeProfile({ ...DEFAULTS });
  };

  return { profile, updateProfile, setUiLanguage, resetProfile };
}
