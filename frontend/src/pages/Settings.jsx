import React from 'react';

function Settings() {
  return (
    <div className="min-h-screen bg-yellow-50 px-6 py-10">
      <h1 className="text-3xl font-bold text-yellow-900 mb-6">Game Settings</h1>

      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Translate From → To</label>
          <select className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400">
            <option>English → Spanish</option>
            <option>English → French</option>
            <option>Spanish → English</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Game Mode</label>
          <select className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400">
            <option>Multiple Choice</option>
            <option>Fill in the Blank</option>
            <option>Flashcard</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1"># of Words</label>
            <input
              type="number"
              min="1"
              max="20"
              defaultValue="10"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Difficulty</label>
            <select className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400">
              <option>Easy</option>
              <option>Hard</option>
            </select>
          </div>
        </div>

        <button className="w-full bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600 transition">
          Start Game
        </button>
      </div>
    </div>
  );
}

export default Settings;
