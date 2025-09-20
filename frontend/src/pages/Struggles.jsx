import React from "react";
import { useNavigate } from "react-router-dom";
import { StruggleService } from "../lib/services";
import TopSheet from "../components/TopSheet";
import FilterSortSheet from "../components/FilterSortSheet";
import { ROUTES, withSearch } from "../lib/routing";
import HeaderBar from "../components/HeaderBar";

const IconHome = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    className={"w-6 h-6 " + className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5.5 10.5V20h13V10.5" />
  </svg>
);

const IconFilter = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    className={"w-6 h-6 " + className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* simple funnel */}
    <path d="M22 3H2l8 9v6l4 3v-9l8-9z" />
  </svg>
);

export default function Struggles() {
  const navigate = useNavigate();
  const [items, setItems] = React.useState([]);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [sort, setSort] = React.useState("alpha"); // UI only for now

  React.useEffect(() => {
    let alive = true;
    StruggleService.getStruggleWords({ minAttempts: 2, maxItems: 50 })
      .then((list) => {
        if (alive) setItems(list);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] flex flex-col">
      <HeaderBar
        left="home"
        right="filter"
        onRightClick={() => setFilterOpen(true)}  // use your page’s actual setter
      />


      <main className="mx-auto w-full max-w-md px-4 pt-6 pb-28">
        <h1 className="text-xl font-bold text-slate-900">Struggles</h1>
        <p className="text-sm text-slate-500 mt-1">
          Words with low accuracy (mock, from local answers).
        </p>

        <div className="mt-4 grid gap-3">
          {items.length === 0 && (
            <div className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4 text-slate-600">
              No struggle words yet — keep practicing!
            </div>
          )}

          {items.map((it, i) => (
            <div key={i} className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-slate-900 font-semibold">{it.word}</div>
                  <div className="text-xs text-slate-500">
                    {it.attempts} attempts • {it.accuracy}% accuracy
                  </div>
                </div>
                <button
                  onClick={() => navigate(withSearch(ROUTES.GAME_MC, { r: Date.now() }), { replace: true })}
                  className="rounded-xl bg-emerald-500 text-white text-sm font-medium px-3 py-2 active:scale-[0.98] transition"
                >
                  Practice
                </button>
              </div>
              <div className="mt-3 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-rose-400" style={{ width: `${it.accuracy}%` }} />
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Filter TopSheet (UI-only) */}
      <TopSheet open={filterOpen} onOpenChange={setFilterOpen} labelOpen="Swipe up to close">
        <FilterSortSheet
          initialSort={sort}
          onApplied={(selected) => {
            setSort(selected);   // keep for future functional sorting
            setFilterOpen(false);
          }}
        />
      </TopSheet>
    </div>
  );
}
