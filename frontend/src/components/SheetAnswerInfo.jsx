import React from "react";

/**
 * Unified bottom‑sheet content for ANSWER screens (bilingual).
 * Shows: Overview (Given/Translated), Definition [EN/ES], Part of Speech,
 * Examples [EN/ES], Forms [EN/ES], Synonyms [EN/ES].
 *
 * You can pass strings or arrays for any EN/ES field.
 * Omitted fields fall back to sensible defaults.
 */
export default function SheetAnswerInfo({
  // Overview
  word = "aprender",
  translated = "to learn",

  // Definition
  definitionEN = "Acquire knowledge or skill.",
  definitionES = "Adquirir conocimiento o habilidad.",

  // Part of speech (kept single; usually language‑independent enough for UI)
  partOfSpeech = "verb",

  // Examples
  examplesEN = ["I’m trying to learn Spanish."],
  examplesES = ["Estoy tratando de aprender español."],

  // Forms
  formsEN = ["learn", "learned", "learning"],
  formsES = ["aprendo", "aprendiste", "aprendiendo"],

  // Synonyms
  synonymsEN = ["study", "memorize"],
  synonymsES = ["estudiar", "memorizar"],
}) {
  const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

  const LineLabel = ({ code }) => (
    <span className="text-slate-500 text-xs mr-2 uppercase tracking-wide">[{code}]</span>
  );

  const BilingualLines = ({ en, es }) => {
    const enList = toArray(en);
    const esList = toArray(es);
    return (
      <div className="space-y-1.5 text-slate-800">
        {enList.length > 0 && (
          <div>
            <LineLabel code="EN" />
            <span>{Array.isArray(en) ? enList.join(", ") : enList[0]}</span>
          </div>
        )}
        {esList.length > 0 && (
          <div>
            <LineLabel code="ES" />
            <span>{Array.isArray(es) ? esList.join(", ") : esList[0]}</span>
          </div>
        )}
      </div>
    );
  };

  const BilingualBullets = ({ en, es }) => {
    const enList = toArray(en);
    const esList = toArray(es);
    return (
      <div className="space-y-1.5 text-slate-800">
        {enList.length > 0 && (
          <div>
            <LineLabel code="EN" />
            <span>{enList[0]}</span>
          </div>
        )}
        {esList.length > 0 && (
          <div>
            <LineLabel code="ES" />
            <span>{esList[0]}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-md sm:max-w-lg pb-6">
      {/* Overview */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-2 text-slate-600 font-semibold">Overview</header>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-800">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Given</p>
            <p className="mt-1 font-semibold">“{word}”</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Translated</p>
            <p className="mt-1 font-semibold">{translated}</p>
          </div>
        </div>
      </section>

      {/* Definition [EN/ES] */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M4 19.5V6.4c0-.8.6-1.4 1.4-1.4H12v14H6.5A2.5 2.5 0 0 1 4 19.5zM12 5h5.1C18 5 19 6 19 7.1V19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Definition
        </header>
        <BilingualBullets en={definitionEN} es={definitionES} />
      </section>

      {/* Part of Speech (single) */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M4 12h16M7 5l5 7-5 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Part of Speech
        </header>
        <p className="text-slate-800">{partOfSpeech}</p>
      </section>

      {/* Examples [EN/ES] */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M7 7h10M7 12h7M7 17h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Examples
        </header>
        <BilingualLines en={examplesEN} es={examplesES} />
      </section>

      {/* Forms [EN/ES] */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4 mb-3">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        Forms
        </header>
        <BilingualLines en={formsEN} es={formsES} />
      </section>

      {/* Synonyms [EN/ES] */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-4">
        <header className="mb-1.5 flex items-center gap-2 text-slate-600 font-semibold">
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-slate-500">
            <path d="M8 12h8M6 16h12M10 8h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Synonyms
        </header>
        <BilingualLines en={synonymsEN} es={synonymsES} />
      </section>
    </div>
  );
}
