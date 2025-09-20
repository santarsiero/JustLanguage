import React from "react";

/**
 * Non-functional (UI only) sort/filter sheet.
 * Props:
 *  - initialSort: "alpha" | "learned"
 *  - onApplied(selected) -> closes in the parent
 */
export default function FilterSortSheet({ initialSort = "alpha", onApplied }) {
  const [selected, setSelected] = React.useState(initialSort);

  React.useEffect(() => { setSelected(initialSort); }, [initialSort]);

  const Option = ({ val, label }) => {
    const active = selected === val;
    return (
      <button
        type="button"
        onClick={() => setSelected(val)}
        className={
          "w-full rounded-xl px-4 py-3 text-sm font-medium ring-1 transition " +
          (active
            ? "bg-emerald-500 text-white ring-emerald-300"
            : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50")
        }
      >
        {label}
      </button>
    );
  };

  return (
    // 👇 Centered, mobile-width container (same pattern as game sheets)
    <div className="mx-auto w-full max-w-md px-4 py-4">
      <h2 className="text-center font-semibold text-slate-900 mb-3">Sort &amp; Filter</h2>

      <div className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
        <div className="text-sm text-slate-500 mb-2">Sort order</div>
        <div className="grid grid-cols-2 gap-2">
          <Option val="alpha" label="Alphabetical" />
          <Option val="learned" label="Learned order" />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Choose one. Changes apply when you tap <span className="font-medium text-slate-700">Apply</span>.
        </p>
      </div>

      <button
        onClick={() => onApplied?.(selected)}
        className="mt-5 w-full rounded-2xl bg-amber-400 text-slate-900 font-semibold py-3 shadow-[0_10px_24px_rgba(245,158,11,0.35)] ring-1 ring-amber-300 hover:brightness-95 active:scale-[0.99] transition"
      >
        Apply
      </button>

      {/* Removed duplicate "Swipe up to close" text; TopSheet already shows the handle/label */}
    </div>
  );
}
