// src/pages/Profile.jsx
import React from "react";
import HeaderBar from "../components/HeaderBar";
import BottomBar from "../components/BottomBar";
import TopSheet from "../components/TopSheet";
import UserSettingsSheet from "../components/UserSettingsSheet";

export default function Profile() {
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  // Lightweight placeholder summary so UI renders nicely in v1.
  // Replace with real values or a hook later.
  const summary = React.useMemo(
    () => ({
      name: "Guest",
      level: 3,
      xp: 1200,
      xpTarget: 3000,
      streakDays: 1,
    }),
    []
  );

  const xpPct = Math.max(
    0,
    Math.min(100, Math.round((summary.xp / Math.max(1, summary.xpTarget)) * 100))
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] text-slate-900 pb-28">
      <HeaderBar
        left="home"
        right="cog"
        onRightClick={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-screen-sm px-4">
        <h1 className="sr-only">Profile</h1>

        {/* Profile summary card */}
        <section
          aria-labelledby="profile-summary-title"
          className="mt-4 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm px-5 py-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="grid place-items-center w-12 h-12 rounded-full bg-emerald-100 ring-1 ring-emerald-200 select-none"
                aria-hidden="true"
              >
                <span className="text-xl">🧠</span>
              </div>
              <div>
                <div className="text-sm text-slate-500">Username</div>
                <div
                  id="profile-summary-title"
                  className="text-base font-semibold text-slate-900"
                >
                  {summary.name}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm text-slate-500">Level</div>
              <div className="text-base font-semibold"> {summary.level} </div>
            </div>
          </div>

          {/* XP progress */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>XP</span>
              <span>
                {summary.xp} / {summary.xpTarget} XP
              </span>
            </div>
            <div
              className="mt-2 h-2 w-full rounded-full bg-slate-200/70"
              role="progressbar"
              aria-label="XP progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={xpPct}
            >
              <div
                className="h-2 rounded-full bg-emerald-500"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* Streak */}
        <section className="mt-4 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm px-5 py-4">
          <div className="flex items-center gap-3">
            <div
              className="grid place-items-center w-10 h-10 rounded-xl bg-amber-100 ring-1 ring-amber-200 select-none"
              aria-hidden="true"
            >
              <span className="text-lg">🔥</span>
            </div>
            <div>
              <div className="text-sm text-slate-500">Streak</div>
              <div className="text-base font-semibold">
                {summary.streakDays} day{summary.streakDays === 1 ? "" : "s"}
              </div>
            </div>
          </div>
        </section>

        {/* Achievements */}
        <section className="mt-6" aria-labelledby="achievements-title">
          <h2
            id="achievements-title"
            className="text-lg font-semibold tracking-tight"
          >
            Achievements
          </h2>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {/* Each badge is a consistent card */}
            <Achievement title="Daily Goal" subtitle="10m" emoji="🎯" />
            <Achievement title="New Learner" subtitle="Joined" emoji="📗" />
            <Achievement title="Level Up" subtitle={`Lv ${summary.level}`} emoji="🚀" />
            <Achievement title="Quizzer" subtitle="10 answers" emoji="🧩" />
            <Achievement title="Consistency" subtitle="1d" emoji="🏆" />
            <Achievement title="Bilingual" subtitle="EN" emoji="💬" />
          </div>
        </section>
      </main>

      {/* Settings sheet (unified) */}
      <TopSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        aria-labelledby="settings-title"
      >
        <UserSettingsSheet />
      </TopSheet>

      <BottomBar active="profile" />
    </div>
  );
}

/** Small local card for achievements (keeps Profile.jsx self-contained for v1) */
function Achievement({ emoji, title, subtitle }) {
  return (
    <div className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm px-4 py-3">
      <div className="flex items-center gap-2">
        <div
          className="grid place-items-center w-8 h-8 rounded-xl bg-slate-100 ring-1 ring-slate-200 select-none"
          aria-hidden="true"
        >
          <span className="text-base">{emoji}</span>
        </div>
        <div>
          <div className="text-[13px] font-semibold text-slate-900 leading-4">
            {title}
          </div>
          <div className="text-[12px] text-slate-500 leading-4">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}
