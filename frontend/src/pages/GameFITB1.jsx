import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import BottomSheet from "../components/BottomSheet";
import BallProgressCard from "../components/BallProgressCard";
import SheetGameInfo from "../components/SheetGameInfo";
import TopSheet from "../components/TopSheet";
import GameSettingsSheet from "../components/GameSettingsSheet";
import { routeForType, pickNextType, pickGivenLanguage, withSearch } from "../lib/routing";
import useGameSettings from "../hooks/useGameSettings";
import { QuestionService, AnswerService } from "../lib/services";
import { ROUTES } from "../lib/routing";
import HeaderBar from "../components/HeaderBar";
import { recordResult } from "../lib/stats";

export default function GameFITB1() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = location || {};

  const ballName = state?.ballName ?? "Basics";
  const ballPct = state?.ballPct ?? 0;

  const [input, setInput] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [pending, setPending] = useState(false);

  // Given language for THIS question (picked on mount)
  const { settings } = useGameSettings();
  const [givenLang, setGivenLang] = React.useState(() => pickGivenLanguage(settings.languages));
  
  // Re-pick on every navigation (your ?r=timestamp ensures a new location.key)
  // and when applied settings.languages change.
  React.useEffect(() => {
    setGivenLang(pickGivenLanguage(settings.languages));
  }, [location.key, settings.languages]);
  

  const [q, setQ] = React.useState(null);
  const word = q?.word ?? "aprender";
  const translated = q?.translated ?? "to learn";
  const expected = q?.expected ?? word;  

  React.useEffect(() => {
    let alive = true;
    QuestionService.getNextQuestion({ type: "spell", givenLang, settings })
      .then(next => { if (alive) setQ(next); })
      .catch(() => {});
    return () => { alive = false; };
  }, [givenLang, settings]);

  const normalized = (s) => s.trim().toLowerCase();
  const canSubmit = input.trim().length > 0;

  const handleSubmit = () => {
    if (pending) return;
    if (!canSubmit) return;
    const isCorrect = normalized(input) === normalized(expected);

    AnswerService.submitAnswer({
      sessionId: "local",
      questionId: q?.id ?? "mock",
      type: "spell",
      userAnswer: input,
      correct: normalized(input) === normalized(expected),
    }).catch(() => {});

    // Persist basic per-word stats (frontend-only)
    try {
      recordResult({
        wordId: q?.id ?? word,
        correct: normalized(input) === normalized(expected),
      });
    } catch {}

    const payload = { isCorrect, word, translated, userAnswer: input, ballName, ballPct, questionId: q?.id ?? "mock" };
     setPending(true);
    if (isCorrect) {
      navigate(ROUTES.GAME_CORRECT, { state: { ...payload, nextRoute: ROUTES.ANSWER_FITB, givenLang }, replace: true });
    } else {
      navigate(ROUTES.ANSWER_FITB, { state: { ...payload, givenLang } });
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && canSubmit) { e.preventDefault(); handleSubmit(); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] flex flex-col">
      {/* Top bar */}
      <HeaderBar
        left="home"
        right="cog"
        showAccent
        onRightClick={() => setSettingsOpen(true)}
      />


      {/* Thin stripe */}
      <div className="w-full h-1.5 bg-slate-200">
        <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${ballPct}%` }} />
      </div>

      {/* Main */}
      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-4">
        {/* Context */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 ring-1 ring-emerald-200/70">
          <svg width="16" height="16" viewBox="0 0 24 24" className="text-emerald-600">
            <path d="M4 6h16M4 12h10M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-sm font-semibold text-slate-700">{ballName}</span>
        </div>

        {/* Ball progress (high) */}
        <div className="w-full mb-4">
          <BallProgressCard
            compact
            pct={ballPct}
            progress={(ballPct || 0) / 100}
            ballName={ballName}
            onClick={() => navigate(ROUTES.PROGRESS)}
          />
        </div>

        {/* Prompt */}
        <div className="text-center text-sm text-slate-500">
          {givenLang === "es" ? "Fill in the missing word" : "Translate the missing word to Spanish"}
        </div>
        <div className="mt-3 rounded-xl bg-sky-50 text-slate-800 text-center py-3 font-medium">
          {givenLang === "es"
            ? <>Estoy tratando de <span className="underline decoration-slate-400">_______</span> español.</>
            : <>I am trying to <span className="underline decoration-slate-400">_______</span> Spanish.</>}
        </div>


        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={givenLang === "es" ? "Type the missing word (e.g., aprender)" : "Enter Spanish (e.g., aprender)"}
            autoCapitalize="none"
            autoCorrect="off"
            className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
          />
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || pending}
            aria-disabled={!canSubmit || pending}
            className="px-4 py-3 rounded-xl bg-amber-400 text-slate-900 font-semibold shadow hover:bg-amber-300 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Submit
          </button>
        </div>
      </main>

      {/* Bottom sheet (shared game variant) */}
      <BottomSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        minHeight={70}
        className="bg-gradient-to-b from-white to-slate-50"
        labelClosed="More info"
        labelOpen="Hide info"
      >
        <SheetGameInfo
          word={word}
          translated={translated}
          definition="Acquire knowledge or skill."
          partOfSpeech="verb"
          examples={["Estoy tratando de aprender español."]}
          forms={["aprendo", "aprendiste", "aprendiendo"]}
          synonyms={["estudiar", "memorizar"]}
        />
        <div className="pointer-events-none absolute inset-x-0 -top-4 h-4 bg-gradient-to-b from-slate-900/10 to-transparent rounded-t-3xl" />
      </BottomSheet>
      <TopSheet open={settingsOpen} onOpenChange={setSettingsOpen} labelOpen="Swipe up to close">
        <GameSettingsSheet
          open={settingsOpen}
          onApplied={(committed) => {
            setSettingsOpen(false);
            const nextType = pickNextType(committed.types);
            const path = routeForType(nextType);
            navigate(withSearch(path, { r: Date.now() }), { replace: true });
          }}
        />
      </TopSheet>
    </div>
  );
}
