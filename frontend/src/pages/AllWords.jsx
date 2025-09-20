// src/pages/AllWords.jsx
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CatalogService } from "../lib/services";
import WordDetailDrawer from "../components/WordDetailDrawer";
import TopSheet from "../components/TopSheet";
import FilterSortSheet from "../components/FilterSortSheet";
import HeaderBar from "../components/HeaderBar";

const IconHome = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={"w-6 h-6 " + className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5.5 10.5V20h13V10.5" />
  </svg>
);

const IconFilter = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={"w-6 h-6 " + className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 3H2l8 9v6l4 3v-9l8-9z" />
  </svg>
);

export default function AllWords() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const ballId = params.get("ballId") || "";
  const qParam = params.get("q") || "";

  const [query, setQuery] = React.useState(qParam);
  const [words, setWords] = React.useState([]);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(null);

  const [filterOpen, setFilterOpen] = React.useState(false);
  const [sortOrder, setSortOrder] = React.useState("alpha"); // UI only for now

  React.useEffect(() => {
    let alive = true;
    CatalogService.getWords({ ballId, q: qParam })
      .then((w) => { if (alive) setWords(w); })
      .catch(() => {});
    return () => { alive = false; };
  }, [ballId, qParam]);

  const onSearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (query) next.set("q", query);
    else next.delete("q");
    setParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] flex flex-col">
      {/* MOBILE WIDTH WRAPPER VIA max-w-md */}
      <HeaderBar
        left="home"
        right="filter"
        onRightClick={() => setFilterOpen(true)}  // use your page’s actual setter
      />


      <main className="mx-auto w-full max-w-md px-4 pt-6 pb-28">
        <h1 className="text-xl font-bold text-slate-900">All Words</h1>

        <form onSubmit={onSearch} className="mt-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search words..."
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 outline-none ring-0 focus:border-slate-300"
          />
        </form>

        <div className="mt-4 grid gap-2">
          {words.map((w) => (
            <button
              key={w.id}
              onClick={() => { setActive(w); setOpen(true); }}
              className="text-left rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-3 active:scale-[0.99] transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-slate-900 font-semibold">{w.es}</div>
                  <div className="text-slate-500 text-sm">{w.en}</div>
                </div>
                {w.pos && <div className="text-xs text-slate-500">{w.pos}</div>}
              </div>
            </button>
          ))}
        </div>
      </main>

      <WordDetailDrawer open={open} onOpenChange={setOpen} word={active} />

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
