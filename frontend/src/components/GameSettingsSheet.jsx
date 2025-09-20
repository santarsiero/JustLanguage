// src/components/GameSettingsSheet.jsx
import React from "react";
import useGameSettings, { DEFAULT_SETTINGS } from "../hooks/useGameSettings";
import PillToggle from "./PillToggle";
import SegmentedControl from "./SegmentedControl";

const TYPE_LABELS = {
  mc: "Multiple Choice",
  spell: "Spelling",
  fill: "Fill In",
  flash: "Flash Card",
};
const LANG_LABELS = {
  en: "English",
  es: "Spanish",
};

export default function GameSettingsSheet({ open, onApplied, onClose }) {
  const { settings, applySettings, createDraft } = useGameSettings();

  // Local draft (discard on close if not applied)
  const [draft, setDraft] = React.useState(() => createDraft());

  // Reset draft any time committed settings change (e.g., opened after a prior apply)
  React.useEffect(() => {
    if (open) {
      setDraft(createDraft()); // pull latest committed (already normalized to defaults)
    }
  }, [open, createDraft]);
  

  const toggleMulti = (key, val) => {
    setDraft((d) => {
      const arr = new Set(d[key] || []);
      if (arr.has(val)) arr.delete(val);
      else arr.add(val);
      return { ...d, [key]: Array.from(arr) };
    });
  };

  const setDifficulty = (val) => setDraft((d) => ({ ...d, difficulty: val }));

  const handleApply = () => {
    const committed = applySettings(draft);
    onApplied?.(committed); // parent decides what "new question" means
  };

  return (
    <div className="mx-auto w-full max-w-md sm:max-w-lg">
      {/* Header */}
      <div className="py-2 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Game Settings</h2>
      </div>

      {/* Section: Types of questions */}
      <section className="mt-3 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-slate-600 mb-3">Types of Questions</h3>
        <div className="grid grid-cols-2 gap-2">
          {["mc", "spell", "fill", "flash"].map((t) => (
            <PillToggle
              key={t}
              label={TYPE_LABELS[t]}
              selected={(draft.types || []).includes(t)}
              onToggle={() => toggleMulti("types", t)}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Select any number of types. If none selected, defaults to {TYPE_LABELS[DEFAULT_SETTINGS.types[0]]}.
        </p>
      </section>

      {/* Section: Given Language */}
      <section className="mt-3 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-slate-600 mb-3">Given Language</h3>
        <div className="grid grid-cols-2 gap-2">
          {["en", "es"].map((l) => (
            <PillToggle
              key={l}
              label={LANG_LABELS[l]}
              selected={(draft.languages || []).includes(l)}
              onToggle={() => toggleMulti("languages", l)}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Select one or both. If none selected, defaults to {LANG_LABELS[DEFAULT_SETTINGS.languages[0]]}.
        </p>
      </section>

      {/* Section: Question Difficulty */}
      <section className="mt-3 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-slate-600 mb-3">Question Difficulty</h3>
        <SegmentedControl
          value={draft.difficulty}
          onChange={setDifficulty}
          options={[
            { value: "easy", label: "Easy" },
            { value: "medium", label: "Medium" },
            { value: "hard", label: "Hard" },
          ]}
        />
      </section>

      {/* Apply button */}
      <div className="mt-4">
        <button
          type="button"
          onClick={handleApply}
          className="w-full py-3 rounded-xl bg-amber-400 text-slate-900 font-semibold shadow hover:bg-amber-300 active:scale-[0.98] transition"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
