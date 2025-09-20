import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import logo from '../assets/logo.png';

function Onboarding() {
  const navigate = useNavigate();

  const handleContinue = () => {
    // TODO: if user has prefs, skip to /home
    navigate('/settings');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm sm:max-w-md">
        <div className="relative rounded-3xl bg-white shadow-[0_10px_30px_rgba(2,6,23,0.06)] ring-1 ring-slate-100 p-6 sm:p-8 fade-in-up">
          {/* Header */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2">
              <img src={logo} alt="Just Language" className="w-8 h-8 object-contain float" />
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Welcome!</h1>
            </div>
            <p className="mt-2 text-slate-600">Let’s set things up so you can start learning fast.</p>
          </div>

          {/* Feature highlights */}
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-yellow-400 shrink-0"></div>
              <div>
                <p className="text-slate-900 font-semibold">Pick your language pair</p>
                <p className="text-slate-600 text-sm">Choose what you translate from and to.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-yellow-400 shrink-0"></div>
              <div>
                <p className="text-slate-900 font-semibold">Choose a game mode</p>
                <p className="text-slate-600 text-sm">Multiple Choice, Fill‑in‑the‑Blank, or Flashcards.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-yellow-400 shrink-0"></div>
              <div>
                <p className="text-slate-900 font-semibold">Start your first session</p>
                <p className="text-slate-600 text-sm">We’ll track progress and keep it fun.</p>
              </div>
            </div>
          </div>

          {/* Primary CTA */}
          <button
            onClick={handleContinue}
            className="mt-8 w-full inline-flex items-center justify-center rounded-2xl bg-yellow-400 text-slate-900 font-semibold py-3
                       transition-transform duration-150 hover:brightness-95 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-yellow-400/60"
          >
            Continue
          </button>

          {/* Secondary actions */}
          <div className="mt-4 flex items-center justify-between text-sm">
            <Link to="/login" className="text-slate-600 hover:text-slate-900 underline-offset-4 hover:underline">
              I have an account
            </Link>
            <Link to="/home" className="text-slate-400 hover:text-slate-700 transition-colors">
              Skip for now →
            </Link>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">Onboarding • Step 1 of 1</p>
      </div>
    </div>
  );
}

export default Onboarding;
