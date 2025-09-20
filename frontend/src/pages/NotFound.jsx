import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from "../lib/routing";

function NotFound() {
  return (
    <div className="min-h-screen bg-red-50 px-6 py-10 flex flex-col items-center justify-center text-center">
      <h1 className="text-5xl font-bold text-red-600 mb-4">404</h1>
      <p className="text-gray-700 text-lg mb-6">Oops! The page you’re looking for doesn’t exist.</p>
      <Link to={ROUTES.LANDING} className="text-red-500 hover:underline font-medium">
        ← Back to Home
      </Link>
    </div>
  );
}

export default NotFound;
