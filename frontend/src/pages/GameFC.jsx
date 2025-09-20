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

export default function GameFC() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = location || {};

  const ballName = state?.ballName ?? "Basics";
  const ballPct = state?.ballPct ?? 0;

  const [revealed, setRevealed] = useState(false);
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
  
  const handleReveal = () => setRevealed(true);

  const [q, setQ] = React.useState(null);
  const word = q?.word ?? "aprender";
  const translated = q?.translated ?? "to learn";

  React.useEffect(() => {
    let alive = true;
    QuestionService.getNextQuestion({ type: "flash", givenLang, settings })
      .then(next => { if (alive) setQ(next); })
      .catch(() => {});
    return () => { alive = false; };
  }, [givenLang, settings]);

  const goToAnswer = (assessedCorrect) => {
    if (pending) return;
    setPending(true);
    AnswerService.submitAnswer({
      sessionId: "local",
      questionId: q?.id ?? "mock",
      type: "flash",
      correct: assessedCorrect === true,
    }).catch(() => {});

    // Persist basic per-word stats (frontend-only)
    try {
      recordResult({
        wordId: q?.id ?? word,
        correct: assessedCorrect === true,
      });
    } catch {}

    navigate(ROUTES.ANSWER_FC, {
      state: { word, translated, ballName, ballPct, assessedCorrect, givenLang, questionId: q?.id ?? "mock" },
    });    
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] flex flex-col">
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
      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-6">
        {/* Context pill */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-mint-50 px-3 py-1 ring-1 ring-mint-200/70">
          <svg width="16" height="16" viewBox="0 0 24 24" className="text-mint-600">
            <path d="M4 6h16M4 12h10M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-sm font-semibold text-slate-700">{ballName}</span>
        </div>

        {/* Ball progress */}
        <div className="w-full mb-4">
          <BallProgressCard
            compact
            pct={ballPct}
            progress={(ballPct || 0) / 100}
            ballName={ballName}
            onClick={() => navigate(ROUTES.PROGRESS)}
          />
        </div>

        {/* Flashcard */}
        <div
          className="w-full aspect-[3/2] rounded-2xl shadow-md ring-1 ring-slate-200 bg-white grid place-items-center text-xl font-semibold text-slate-800 cursor-pointer"
          onClick={handleReveal}
        >
          {!revealed
            ? (givenLang === "es" ? word : translated)
            : (givenLang === "es" ? translated : word)
          }

        </div>

        {/* Self-assess CTA */}
        {revealed && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => goToAnswer(true)}
              disabled={pending}
              aria-disabled={pending}
              className="py-3 rounded-xl bg-emerald-500 text-white font-semibold shadow hover:bg-emerald-400 transition"
            >
              I knew this
            </button>
            <button
              onClick={() => goToAnswer(false)}
              disabled={pending}
              aria-disabled={pending}
              className="py-3 rounded-xl bg-rose-500 text-white font-semibold shadow hover:bg-rose-400 transition"
            >
              I didn’t know
            </button>
          </div>
        )}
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
