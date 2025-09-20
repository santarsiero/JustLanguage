import React from "react";

const UserService = {
  async getProfile() {
    try { return JSON.parse(localStorage.getItem("jl_profile") || "null"); }
    catch { return null; }
  },
  async saveProfile(p) {
    try { localStorage.setItem("jl_profile", JSON.stringify(p)); } catch {}
    return true;
  },
  async getAppLang() {
    return localStorage.getItem("jl_appLang") || "en";
  },
  async setAppLang(lng) {
    try { localStorage.setItem("jl_appLang", lng); } catch {}
    return true;
  },
  async logout() {
    // no-op in v1
    return true;
  },
};
  

export default function UserSettingsSheet({ onApplied }) {
  // current values from storage
  const [profile, setProfile] = React.useState({ name: "Guest", goalMinutes: 10 });
  const [appLang, setAppLang] = React.useState("en"); // switches immediately

  React.useEffect(() => {
    UserService.getProfile()
      .then((u) => u && setProfile((p) => ({ ...p, ...u })))
      .catch(() => {});
    UserService.getAppLang()
      .then((lng) => lng && setAppLang(lng))
      .catch(() => {});
  }, []);

  // immediate language switch
  const handleLang = async (lng) => {
    setAppLang(lng);
    try { await UserService.setAppLang(lng); } catch {}
  };

  const [draftName, setDraftName] = React.useState("");
  const [draftGoal, setDraftGoal] = React.useState(10);

  React.useEffect(() => {
    setDraftName(profile.name ?? "Guest");
    setDraftGoal(profile.goalMinutes ?? 10);
  }, [profile]);

  const apply = async () => {
    const next = { ...profile, name: draftName.trim() || "Guest", goalMinutes: draftGoal };
    try {
      await UserService.saveProfile(next);
      setProfile(next);
    } catch {}
    onApplied?.(next);
  };

  const logout = async () => {
    try { await UserService.logout(); } catch {}
    onApplied?.();
    // in a real app, you might navigate to /auth or reload here
  };

  return (
    <div className="mx-auto max-w-screen-sm w-full px-4 py-6 pb-[env(safe-area-inset-bottom)]">
      <h2 id="settings-title" className="text-center text-lg font-semibold text-slate-900 mb-4">
        User Settings
      </h2>

      {/* App language (immediate) */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 mb-4">
        <p className="text-sm font-semibold text-slate-800 mb-3">App language</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            aria-pressed={appLang === "en"}
            onClick={() => handleLang("en")}
            className={
              "rounded-2xl px-4 py-3 font-semibold ring-1 transition active:scale-[0.98] " +
              (appLang === "en"
                ? "bg-emerald-500 text-white ring-emerald-300"
                : "bg-white text-slate-800 ring-slate-200")
            }
          >
            English
          </button>
          <button
            aria-pressed={appLang === "es"}
            onClick={() => handleLang("es")}
            className={
              "rounded-2xl px-4 py-3 font-semibold ring-1 transition active:scale-[0.98] " +
              (appLang === "es"
                ? "bg-emerald-500 text-white ring-emerald-300"
                : "bg-white text-slate-800 ring-slate-200")
            }
          >
            Spanish
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2">Switches immediately.</p>
      </div>

      {/* Display name */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 mb-4">
        <p className="text-sm font-semibold text-slate-800 mb-2">Display name</p>
        <input
          id="display-name"
          type="text"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-300"
          placeholder="Your name"
        />
      </div>

      {/* Daily goal */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 mb-2">
        <p className="text-sm font-semibold text-slate-800 mb-2">Daily goal</p>
        <div className="flex items-center gap-3">
          <input
            id="daily-goal"
            type="range"
            min={5}
            max={60}
            step={5}
            value={draftGoal}
            onChange={(e) => setDraftGoal(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <span className="text-sm text-slate-600">{draftGoal}m</span>
        </div>
        <p className="text-xs text-slate-500 mt-2">Applies when you tap Apply.</p>
      </div>

      {/* Logout */}
      <button
        aria-label="Log out"
        onClick={logout}
        className="w-full mt-3 rounded-2xl border border-rose-200 text-rose-600 font-semibold py-3 bg-white hover:bg-rose-50 active:scale-[0.99] transition"
      >
        Log out
      </button>

      {/* Apply */}
      <button
        onClick={apply}
        className="mt-4 w-full rounded-2xl bg-amber-400 text-slate-900 font-semibold py-3 shadow-[0_10px_24px_rgba(245,158,11,0.35)] ring-1 ring-amber-300 hover:brightness-95 active:scale-[0.99] transition"
      >
        Apply
      </button>

      <p className="text-center text-xs text-slate-500 mt-4">Swipe up to close</p>
    </div>
  );
}
