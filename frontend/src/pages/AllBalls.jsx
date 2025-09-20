// src/pages/AllBalls.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { CatalogService } from "../lib/services";
import TopSheet from "../components/TopSheet";
import FilterSortSheet from "../components/FilterSortSheet";
import { ROUTES, withSearch } from "../lib/routing";
import HeaderBar from "../components/HeaderBar";

export default function AllBalls() {
  const navigate = useNavigate();
  const [balls, setBalls] = React.useState([]);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [sortOrder, setSortOrder] = React.useState("alpha"); // UI only for now

  React.useEffect(() => {
    let alive = true;
    CatalogService.getBalls()
      .then((b) => { if (alive) setBalls(b); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] flex flex-col">
      {/* MOBILE WIDTH WRAPPER VIA max-w-md */}
      <HeaderBar
        left="home"
        right="filter"
        onRightClick={() => setFilterOpen(true)}  // use your page’s actual setter
      />


      <main className="mx-auto w-full max-w-md px-4 pt-6 pb-28">
        <h1 className="text-xl font-bold text-slate-900">All Balls</h1>

        <div className="mt-4 grid gap-3">
          {balls.map((b) => (
            <button
              key={b.id}
              onClick={() => navigate(withSearch(ROUTES.WORDS, { ballId: b.id }))}
              className="text-left rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4 active:scale-[0.99] transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-slate-900 font-semibold">{b.name}</div>
                  <div className="text-sm text-slate-500">{b.pct ?? 0}% complete</div>
                </div>
                <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: `${b.pct ?? 0}%` }} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* Top Sheet: UI-only sort */}
      <TopSheet open={filterOpen} onOpenChange={setFilterOpen} labelOpen="Swipe up to close">
        <FilterSortSheet
          initialSort={sortOrder}
          onApplied={(chosen) => {
            setSortOrder(chosen); // not applied to list yet (pending backend/logic)
            setFilterOpen(false);
          }}
        />
      </TopSheet>
    </div>
  );
}
