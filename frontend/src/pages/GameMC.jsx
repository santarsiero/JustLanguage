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


export default function GameMC() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = location || {};

  const ballName = state?.ballName ?? "Basics";
  const ballPct = state?.ballPct ?? 0;

  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  // Given language for THIS question (picked on mount, obeys Settings.languages)
  const { settings } = useGameSettings();
  const [givenLang, setGivenLang] = React.useState(() => pickGivenLanguage(settings.languages));

  // Re-pick on every navigation (your ?r=timestamp ensures a new location.key)
  // and when applied settings.languages change.
  React.useEffect(() => {
    setGivenLang(pickGivenLanguage(settings.languages));
  }, [location.key, settings.languages]);


  const [q, setQ] = React.useState(null);

  React.useEffect(() => {
    let alive = true;
    QuestionService.getNextQuestion({ type: "mc", givenLang, settings })
      .then(next => { if (alive) setQ(next); })
      .catch(() => {});
    return () => { alive = false; };
    // re-run when route remounts (your ?r= forces remount), or when givenLang changes
  }, [givenLang, settings]);

  const word = q?.word ?? "aprender";
  const translated = q?.translated ?? "to learn";
  const correctIndex = q?.correctIndex ?? 1;
  const choicesEn = q?.choicesEn ?? ["to run", "to learn", "to eat", "to dance"];
  const choicesEs = q?.choicesEs ?? ["correr", "aprender", "comer", "bailar"];
  const displayedChoices = givenLang === "es" ? choicesEn : choicesEs;

  const handleCheck = () => {
    if (pending) return;
    if (selected == null) return;
    const payload = {
      isCorrect: selected === correctIndex,
      word,
      translated,
      userAnswer: displayedChoices[selected],
      ballName,
      ballPct,
      givenLang,
    };

    AnswerService.submitAnswer({
      sessionId: "local",
      questionId: q?.id ?? "mock",
      type: "mc",
      userAnswer: displayedChoices[selected],
      correct: selected === correctIndex,
    }).catch(() => {});

     // Persist basic per-word stats (frontend-only)
    try {
      recordResult({
        wordId: q?.id ?? word,
        correct: selected === correctIndex,
      });
    } catch {}
    
    if (payload.isCorrect) {
      setPending(true);
      navigate(ROUTES.GAME_CORRECT, {
        state: { ...payload, nextRoute: ROUTES.ANSWER_MC },
        replace: true,
      });
    } else {
      navigate(ROUTES.ANSWER_MC, { state: payload });
    }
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
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${ballPct}%` }}
        />
      </div>

      {/* Main */}
      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-4">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 ring-1 ring-emerald-200/70">
          <svg width="16" height="16" viewBox="0 0 24 24" className="text-emerald-600">
            <path
              d="M4 6h16M4 12h10M4 18h16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-sm font-semibold text-slate-700">{ballName}</span>
        </div>

        <div className="w-full mb-4">
          <BallProgressCard
            compact
            pct={ballPct}
            progress={(ballPct || 0) / 100}
            ballName={ballName}
            onClick={() => navigate(ROUTES.PROGRESS)}
          />
        </div>

        <div className="rounded-2xl bg-white shadow-md ring-1 ring-slate-200 p-4 mb-5">
        <div className="text-center text-sm text-slate-500">
          Translate into <span className="font-medium">{givenLang === "es" ? "English" : "Spanish"}</span>
        </div>

          <div className="mt-3 rounded-xl bg-sky-50 text-slate-800 text-center py-3 font-semibold">
            “{givenLang === "es" ? word : translated}”
          </div>
        </div>

        <div className="space-y-3">
          {displayedChoices.map((c, idx) => {
            const active = selected === idx;
            return (
              <button
                key={c}
                onClick={() => setSelected(idx)}
                className={`w-full py-3 rounded-xl border transition ${
                  active
                    ? "bg-emerald-500 text-white border-emerald-500 shadow"
                    : "bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleCheck}
          className="mt-5 w-full py-3 rounded-xl bg-amber-400 text-slate-900 font-semibold shadow hover:bg-amber-300 transition disabled:opacity-60"
          disabled={pending || selected == null}
          aria-disabled={pending || selected == null}
        >

          Check
        </button>
      </main>

      {/* Bottom sheet */}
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

      {/* Settings Top Sheet */}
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
