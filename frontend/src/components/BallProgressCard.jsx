import React from "react";

/**
 * Dark progress card (mobile scale)
 * Props:
 *  - progress  (0..1)  OR pct (0..100)   // use whichever is easier
 *  - ballName  string                     // e.g., "Basics"
 *  - compact   boolean                    // tighter spacing for in-game use
 *  - className string
 *  - onClick   () => void
 */
export default function BallProgressCard({
  progress,
  pct,
  ballName = "Level 3",
  compact = true,
  className = "",
  onClick,
}) {
  const pctValue =
    typeof pct === "number"
      ? Math.max(0, Math.min(100, pct))
      : Math.max(0, Math.min(100, (progress ?? 0) * 100));

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "w-full text-left rounded-2xl bg-[#0F172A] shadow-xl ring-1 ring-white/10 active:scale-[.99] transition",
        compact ? "p-3" : "p-4",
        className,
      ].join(" ")}
    >
      <div className="flex items-center gap-3">
        {/* small app-ish tile icon */}
        <div className={["grid place-items-center rounded-xl bg-white/10 ring-1 ring-white/15",
                         compact ? "h-8 w-8" : "h-10 w-10"].join(" ")}>
          <svg viewBox="0 0 24 24" className={compact ? "w-5 h-5 text-white/80" : "w-[22px] h-[22px] text-white/80"}>
            <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="currentColor" />
          </svg>
        </div>

        <div className="flex-1 leading-tight">
          <p className={compact ? "text-[12px] text-white/80" : "text-[13px] text-white/80"}>
            You have completed{" "}
            <span className="font-semibold text-white">{Math.round(pctValue)}%</span> of {ballName}
          </p>
          <p className={["font-semibold text-emerald-300", compact ? "text-[12px] mt-0.5" : "text-[13px] mt-1"].join(" ")}>
            Great job!
          </p>
        </div>
      </div>

      {/* progress bar */}
      <div className={compact ? "mt-2 h-2 rounded-full bg-white/12 overflow-hidden" : "mt-3 h-2 rounded-full bg-white/12 overflow-hidden"}>
        <div className="h-full bg-emerald-400" style={{ width: `${pctValue}%` }} />
      </div>
    </button>
  );
}
