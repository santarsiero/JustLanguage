import React from "react";

/**
 * Bottom-sheet content for GAME screens (minimal, uniform).
 * Notes:
 *  - Definition intentionally omits the leading translation "to learn".
 *  - Forms and Synonyms each have their OWN card (Forms first).
 */
export default function SheetGameInfo({
  word = "aprender",
  translated = "to learn",
  definition = "Acquire knowledge or skill.", // no "to learn"
  partOfSpeech = "verb",
  examples = ["Estoy tratando de aprender español."],
  forms = ["aprendo", "aprendiste", "aprendiendo"],
  synonyms = ["estudiar", "memorizar"],
}) {
  const exList = Array.isArray(examples) ? examples : [examples];
  const formsList = Array.isArray(forms) ? forms : String(forms).split(",").map(s => s.trim()).filter(Boolean);
  const synList = Array.isArray(synonyms) ? synonyms : String(synonyms).split(/[·,]/).map(s => s.trim()).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-md sm:max-w-lg pb-6">
      {/* Word chip */}
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-mint-50 px-3 py-1 ring-1 ring-mint-200/70">
        <svg width="16" height="16" viewBox="0 0 24 24" className="text-mint-600">
          <path d="M4 6h16M4 12h10M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="text-sm font-semibold text-slate-700">{word}</span>
      </div>

      {/* Definition */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M4 19.5V6.4c0-.8.6-1.4 1.4-1.4H12v14H6.5A2.5 2.5 0 0 1 4 19.5zM12 5h5.1C18 5 19 6 19 7.1V19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Definition
        </header>
        <p className="text-slate-800 leading-relaxed">“{definition}”</p>
      </section>

      {/* Part of Speech */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M4 12h16M7 5l5 7-5 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Part of Speech
        </header>
        <p className="text-slate-800">{partOfSpeech}</p>
      </section>

      {/* Example(s) */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M7 7h10M7 12h7M7 17h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Example{exList.length > 1 ? "s" : ""}
        </header>
        {exList.length === 1 ? (
          <p className="text-slate-800">{exList[0]}</p>
        ) : (
          <ul className="space-y-1.5 text-slate-800 list-disc pl-5">
            {exList.map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        )}
      </section>

      {/* Forms */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Forms
        </header>
        <p className="text-slate-800">{formsList.join(", ")}</p>
      </section>

      {/* Synonyms */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M8 12h8M6 16h12M10 8h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Synonyms
        </header>
        <p className="text-slate-800">{synList.join(" · ")}</p>
      </section>
    </div>
  );
}
