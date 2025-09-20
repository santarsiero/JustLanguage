import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import playBtn from "../assets/play.png";
import { ProgressService } from "../lib/services";
import { ROUTES } from "../lib/routing";
import HeaderBar from "../components/HeaderBar";
import BottomBar from "../components/BottomBar";
import ProgressIcon from "../components/icons/ProgressIcon";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  const [overview, setOverview] = React.useState({ total: 0, correct: 0, accuracy: 0 });
  React.useEffect(() => {
    let alive = true;
    ProgressService.getOverview()
      .then((o) => alive && setOverview(o))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const accuracy = overview.accuracy ?? 0;

  const upgradeButton = (
    <button
      aria-label="Upgrade"
      title="Upgrade"
      onClick={() => navigate(ROUTES.UPGRADE)}
      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-900 text-amber-300 shadow ring-1 ring-black/5 active:scale-[0.98] transition focus:outline-none focus:ring focus:ring-emerald-300"
    >
      ⚡
    </button>
  );
  

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] text-slate-900 pb-28">
      {/* Header – matches your original (logo on left, ⚡ on right) */}
      <HeaderBar
        left="none"
        right="none"
        rightSlot={upgradeButton}
      />

      {/* Main */}
      <main className="mx-auto max-w-screen-sm px-4">
        {/* Title */}
        <h1 className="sr-only">Home</h1>
        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight">Continue with Level 3</h2>

        {/* Big Play (use your original PNG for the vibe) */}
        <div className="mt-6 flex flex-col items-center">
          <button
            onClick={() => navigate(ROUTES.GAME_MC)}
            aria-label="Tap to start"
            className="relative grid place-items-center w-60 h-60 rounded-full bg-white shadow-[0_12px_40px_rgba(16,185,129,0.22)] ring-1 ring-emerald-200/60 hover:scale-[1.02] active:scale-[0.99] transition-transform"
          >
            <img
              src={playBtn}
              alt=""
              className="w-[70%] h-[70%] object-contain select-none pointer-events-none"
              draggable="false"
            />
          </button>
          <p className="mt-3 text-sm text-slate-500">Tap to start</p>
        </div>

        {/* Categories – same layout/pills as before */}
        <section className="mt-8">
          <h3 className="text-lg font-semibold mb-3">Categories</h3>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => navigate(ROUTES.WORDS)}
              className="rounded-2xl bg-indigo-50 p-4 text-center ring-1 ring-indigo-100 hover:bg-indigo-100 transition"
            >
              <span className="block text-xs font-medium text-slate-800">All Words</span>
            </button>
            <button
              onClick={() => navigate(ROUTES.BALLS)}
              className="rounded-2xl bg-emerald-50 p-4 text-center ring-1 ring-emerald-100 hover:bg-emerald-100 transition"
            >
              <span className="block text-xs font-medium text-slate-800">All Balls</span>
            </button>
            <button
              onClick={() => navigate(ROUTES.STRUGGLES)}
              className="rounded-2xl bg-indigo-50 p-4 text-center ring-1 ring-indigo-100 hover:bg-indigo-100 transition"
            >
              <span className="block text-xs font-medium text-slate-800">Struggles</span>
            </button>
          </div>
        </section>

        {/* My Progress – original dark card style, dynamic accuracy */}
        <section className="mt-8">
          <h3 className="text-lg font-semibold mb-3">My Progress</h3>

          <div
            role="button"
            tabIndex={0}
            onClick={() => navigate(ROUTES.PROGRESS, { state: { from: location.pathname } })}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") && navigate(ROUTES.PROGRESS, { state: { from: location.pathname } })
            }
            className="cursor-pointer select-none rounded-3xl bg-slate-900 text-white p-4 sm:p-5 shadow-xl ring-1 ring-black/5"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg ring-1 ring-white/10 grid place-items-center bg-white/10">
                <ProgressIcon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="text-sm">
                  You have completed <strong className="text-white">{accuracy}%</strong> of Level 3
                </p>
                <p className="text-emerald-300 font-semibold leading-tight mt-0.5">
                  {accuracy >= 80 ? "Crushing it!" : accuracy >= 50 ? "Great job!" : "Let’s build momentum!"}
                </p>

                <div className="mt-3 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${accuracy}%` }} />
                </div>

                <p className="mt-1.5 text-xs text-white/70">{accuracy}% complete</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate(ROUTES.UPGRADE)}
            className="mt-4 w-full rounded-2xl bg-amber-400 text-slate-900 font-semibold py-3 shadow-[0_10px_24px_rgba(245,158,11,0.35)] ring-1 ring-amber-300 hover:brightness-95 active:scale-[0.99] transition"
          >
            Upgrade Plan
          </button>
        </section>
      </main>

      {/* Bottom nav – same icons everywhere + routes */}
      <BottomBar active="home" />
    </div>
  );
}
