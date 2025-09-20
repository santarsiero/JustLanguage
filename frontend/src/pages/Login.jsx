import React from 'react';
import appleSignin from '../assets/social/apple-signin.png';
import googleSignin from '../assets/social/google-signin.png';

function Login() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Login</h1>

        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
            <input
              type="email"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
            <input
              type="password"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="••••••••"
            />
          </div>

          <div className="text-right text-sm text-blue-500 hover:underline cursor-pointer">
            Forgot password?
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
          >
            Sign In
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3 text-sm text-gray-400">
          <span className="h-px flex-1 bg-gray-200" />
          <span>or continue with</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        {/* Social sign-in (PNG buttons) */}
        <div className="grid gap-3 place-items-center">
          <button
            type="button"
            onClick={() => {/* TODO: sign in with Apple */}}
            className="outline-none focus:ring-2 focus:ring-black/30 rounded-xl"
            aria-label="Sign in with Apple"
          >
            <img src={appleSignin} alt="Sign in with Apple" className="h-11 w-auto" />
          </button>

          <button
            type="button"
            onClick={() => {/* TODO: sign in with Google */}}
            className="outline-none focus:ring-2 focus:ring-slate-300 rounded-xl"
            aria-label="Sign in with Google"
          >
            <img src={googleSignin} alt="Sign in with Google" className="h-11 w-auto" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
