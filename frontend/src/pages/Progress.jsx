import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ProgressService } from "../lib/services";
import { ROUTES } from "../lib/routing";
import HeaderBar from "../components/HeaderBar";
import BottomBar from "../components/BottomBar";

export default function Progress() {
  const navigate = useNavigate();
  const location = useLocation();
  const [overview, setOverview] = React.useState({ total: 0, correct: 0, accuracy: 0 });

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const o = await ProgressService.getOverview();
        if (alive) setOverview(o);
      } catch {}
    })();
    return () => (alive = false);
  }, []);

  const handleBack = () => {
    // Prefer explicit route state (from pages that passed it),
    // otherwise try browser history; finally fall back to Home.
    if (location.state && location.state.from) navigate(location.state.from, { replace: true });
    else if (window.history.length > 1) navigate(-1);
    else navigate(ROUTES.HOME);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] text-slate-900 pb-28">
      {/* Header with back + home */}
      <HeaderBar left="back" right="none" onLeftClick={handleBack} />

      {/* Main */}
      <main className="mx-auto max-w-screen-sm px-4 pb-24">
        <h1 className="pt-8 text-2xl font-extrabold">Progress</h1>

        <div className="mt-4 rounded-3xl bg-slate-900 text-white p-4 sm:p-5 shadow-xl ring-1 ring-black/5">
          <div className="text-sm opacity-90">Overall accuracy</div>
          <div className="mt-1 font-semibold">
            {overview.accuracy >= 80 ? "Crushing it!" : overview.accuracy >= 50 ? "Nice work!" : "Let’s build momentum!"}
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-400" style={{ width: `${overview.accuracy}%` }} />
          </div>
          <div className="mt-1.5 text-xs text-white/70">{overview.accuracy}% correct</div>
        </div>

        <div className="mt-4 grid gap-3">
          <div className="rounded-2xl ring-1 ring-slate-200 p-4 bg-white">
            <div className="text-slate-500">Total answered</div>
            <div className="text-xl font-semibold">{overview.total}</div>
          </div>
          <div className="rounded-2xl ring-1 ring-slate-200 p-4 bg-white">
            <div className="text-slate-500">Correct</div>
            <div className="text-xl font-semibold">{overview.correct}</div>
          </div>
          <div className="rounded-2xl ring-1 ring-slate-200 p-4 bg-white">
            <div className="text-slate-500">Accuracy</div>
            <div className="text-xl font-semibold">{overview.accuracy}%</div>
          </div>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem("jl:answers_mock");
            window.location.reload();
          }}
          className="mt-6 underline text-slate-500 hover:text-slate-800 text-sm"
        >
          Reset mock progress
        </button>
      </main>

      {/* Bottom nav */}
      <BottomBar active="progress" />
    </div>
  );
}
