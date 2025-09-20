import React from 'react';

function Search() {
  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10 flex flex-col items-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Search Words</h1>

      <input
        type="text"
        placeholder="Enter a word..."
        className="w-full max-w-md border border-gray-300 rounded-lg px-4 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <div className="w-full max-w-md bg-white rounded-xl shadow p-4 space-y-2">
        <p className="text-gray-700"><strong>Word:</strong> aprender</p>
        <p className="text-gray-700"><strong>Definition:</strong> to learn</p>
        <p className="text-blue-600 text-sm cursor-pointer hover:underline">View Details →</p>
      </div>
    </div>
  );
}

export default Search;
