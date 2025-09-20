import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import logo from '../assets/logo.png'; // <- add your logo here

function Landing() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    // TODO: gate by auth later; for now go to onboarding
    navigate('/onboarding');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm sm:max-w-md">
        {/* Card */}
        <div className="relative rounded-3xl bg-white shadow-[0_10px_30px_rgba(2,6,23,0.06)] ring-1 ring-slate-100 p-6 sm:p-8">
          {/* Brand */}
          <div className="text-center fade-in-up">
            <div className="text-[28px] sm:text-[32px] font-bold tracking-tight text-slate-900">
              <span className="inline-block pb-1 border-b-4 border-yellow-400">Just Language</span>
            </div>
            <p className="mt-3 text-slate-600">Master vocabulary with ease.</p>
          </div>

          {/* Logo */}
          <div className="mt-8 flex justify-center">
            <img
              src={logo}
              alt="Just Language logo"
              className="w-40 h-40 sm:w-48 sm:h-48 object-contain float"
              draggable="false"
            />
          </div>

          {/* Primary CTA */}
          <button
            onClick={handleGetStarted}
            className="mt-8 w-full inline-flex items-center justify-center rounded-2xl bg-yellow-400 text-slate-900 font-semibold py-3
                       transition-transform duration-150 hover:brightness-95 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-yellow-400/60"
          >
            Get started
          </button>

          {/* Secondary actions */}
          <div className="mt-4 flex items-center justify-center gap-3 text-sm">
            <Link
              to="/login"
              className="text-slate-600 hover:text-slate-900 transition-colors underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
            <span className="text-slate-300">•</span>
            <Link
              to="/signup"
              className="text-slate-600 hover:text-slate-900 transition-colors underline-offset-4 hover:underline"
            >
              Create account
            </Link>
          </div>
        </div>

        {/* Tiny footer note / version */}
        <p className="mt-5 text-center text-xs text-slate-400">v0.1 • Mobile‑first preview</p>
      </div>
    </div>
  );
}

export default Landing;
