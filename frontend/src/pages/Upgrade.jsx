import React from "react";
import { useNavigate } from "react-router-dom";
import HeaderBar from "../components/HeaderBar";

const Check = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={"w-5 h-5 " + className} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export default function Upgrade() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7FBFF] to-[#F9FAFB] flex flex-col">
      {/* Header */}
      <HeaderBar
        left="home"
        right="none"
      />


      {/* Main */}
      <main className="mx-auto w-full max-w-md px-4 pt-6 pb-28">
        {/* Hero card */}
        <section className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 shadow-xl ring-1 ring-black/5">
          <div className="text-sm text-emerald-300 font-semibold">Premium</div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Unlock your fastest progress</h1>
          <p className="mt-2 text-white/80">
            Practice without limits, smarter reviews, audio examples, and detailed insights — all in one plan.
          </p>

          <div className="mt-4 h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-400" style={{ width: "72%" }} />
          </div>
          <p className="mt-1.5 text-xs text-white/70">Preview of your next milestone</p>

          <button
            onClick={() => alert("Upgrade flow coming soon")}
            className="mt-5 w-full rounded-2xl bg-amber-400 text-slate-900 font-semibold py-3 shadow-[0_10px_24px_rgba(245,158,11,0.35)] ring-1 ring-amber-300 hover:brightness-95 active:scale-[0.99] transition"
          >
            Upgrade now
          </button>
          <p className="mt-2 text-center text-xs text-white/70">Cancel anytime • No ads</p>
        </section>

        {/* Benefits */}
        <section className="mt-6 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
          <h2 className="font-semibold text-slate-900">What you get</h2>
          <ul className="mt-3 space-y-3">
            <li className="flex items-start gap-3">
              <Check className="text-emerald-500 mt-0.5" />
              <div>
                <div className="font-medium text-slate-900">Unlimited practice</div>
                <div className="text-sm text-slate-600">No daily limits — stay in the flow whenever you want.</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="text-emerald-500 mt-0.5" />
              <div>
                <div className="font-medium text-slate-900">Smart review</div>
                <div className="text-sm text-slate-600">Spaced repetition tailored to your struggles.</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="text-emerald-500 mt-0.5" />
              <div>
                <div className="font-medium text-slate-900">Audio & examples</div>
                <div className="text-sm text-slate-600">Hear native audio and see more sample sentences.</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="text-emerald-500 mt-0.5" />
              <div>
                <div className="font-medium text-slate-900">Progress insights</div>
                <div className="text-sm text-slate-600">Accuracy by type & difficulty, streaks, trends, and more.</div>
              </div>
            </li>
          </ul>
        </section>

        {/* Comparison */}
        <section className="mt-6 grid gap-3">
          <div className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
            <div className="text-sm font-semibold text-slate-900">Free</div>
            <ul className="mt-2 text-sm text-slate-600 space-y-1">
              <li>• Daily practice</li>
              <li>• Core question types</li>
              <li>• Basic progress card</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-white ring-1 ring-emerald-300 shadow-md p-4">
            <div className="text-sm font-semibold text-slate-900">Premium</div>
            <ul className="mt-2 text-sm text-slate-600 space-y-1">
              <li>• Everything in Free</li>
              <li>• Unlimited practice</li>
              <li>• Smart review</li>
              <li>• Audio & extra examples</li>
              <li>• Detailed insights</li>
            </ul>
            <button
              onClick={() => alert("Upgrade flow coming soon")}
              className="mt-3 w-full rounded-xl bg-emerald-500 text-white font-medium py-2.5 active:scale-[0.99] transition"
            >
              Choose Premium
            </button>
          </div>
        </section>

        {/* FAQ (static) */}
        <section className="mt-6 rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-4">
          <h3 className="font-semibold text-slate-900">FAQ</h3>
          <div className="mt-3 space-y-3">
            <div>
              <div className="font-medium text-slate-900">Can I cancel anytime?</div>
              <p className="text-sm text-slate-600">Yes — you can cancel at any time from your profile.</p>
            </div>
            <div>
              <div className="font-medium text-slate-900">Will my progress be saved?</div>
              <p className="text-sm text-slate-600">
                Absolutely. Your words, stats, and streaks remain linked to your account.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
