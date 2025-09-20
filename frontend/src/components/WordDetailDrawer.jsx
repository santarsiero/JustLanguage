import React from "react";
import BottomSheet from "./BottomSheet";

export default function WordDetailDrawer({ open, onOpenChange, word }) {
  if (!word) return null;

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} labelOpen="Swipe down to close">
      {/* 👇 Centered, mobile-width container */}
      <div className="mx-auto w-full max-w-md px-4 py-4">
        <div className="text-sm text-slate-500">Word</div>
        <div className="text-xl font-bold text-slate-900">{word.es}</div>
        <div className="text-slate-600">{word.en}</div>

        {word.pos && (
          <div className="mt-4 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
            <div className="text-sm text-slate-500">Part of speech</div>
            <div className="text-slate-900 font-medium">{word.pos}</div>
          </div>
        )}

        {Array.isArray(word.examples) && word.examples.length > 0 && (
          <div className="mt-3 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
            <div className="text-sm text-slate-500">Examples</div>
            <ul className="mt-2 space-y-1">
              {word.examples.map((ex, i) => (
                <li key={i} className="text-slate-900">• {ex}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
