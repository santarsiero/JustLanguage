import React from "react";

/**
 * Simple dark progress card that matches your existing aesthetic.
 * Props: accuracy (0-100), total (# answers), correct (# correct)
 */
export default function ProgressSummaryCard({ accuracy = 0, total = 0, correct = 0, className = "" }) {
  const pct = Number.isFinite(accuracy) ? Math.max(0, Math.min(accuracy, 100)) : 0;

  return (
    <div className={`rounded-3xl bg-slate-900 text-white p-4 sm:p-5 shadow-xl ring-1 ring-black/5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-white/70">Overall accuracy</div>
          <div className="text-base font-semibold">
            {pct >= 80 ? "Great job!" : pct >= 50 ? "Keep going!" : "Let’s build momentum!"}
          </div>
        </div>
        <div className="text-sm text-white/60">
          <span className="font-semibold text-white">{correct}</span> / {total}
        </div>
      </div>

      <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full bg-emerald-400 transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 text-xs text-white/60">{pct}% correct</div>
    </div>
  );
}
