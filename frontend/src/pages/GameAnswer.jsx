import React from 'react';

function GameAnswer() {
  return (
    <div className="min-h-screen bg-yellow-50 px-6 py-10 flex flex-col items-center justify-center text-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full space-y-6">
        <h1 className="text-2xl font-bold text-yellow-700">Answer Review</h1>

        <div className="space-y-2 text-gray-700">
          <p><strong>Correct Answer:</strong> aprender</p>
          <p><strong>Your Answer:</strong> aprendar</p>
        </div>

        <div className="space-y-3">
          <button className="w-full bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600 transition">
            I Got It Right ✅
          </button>
          <button className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition">
            I Misspelled It ✏️
          </button>
          <button className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition">
            I Got It Wrong ❌
          </button>
        </div>
      </div>
    </div>
  );
}

export default GameAnswer;
