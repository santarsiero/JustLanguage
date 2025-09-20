import React from 'react';

function WordDetail() {
  return (
    <div className="min-h-screen bg-sky-50 px-6 py-10 flex flex-col items-center justify-center text-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-xl w-full space-y-6">
        <h1 className="text-2xl font-bold text-sky-700">Word Detail</h1>

        <div className="text-left text-gray-700 space-y-2">
          <p><strong>Word:</strong> aprender</p>
          <p><strong>Translation:</strong> to learn</p>
          <p><strong>Part of Speech:</strong> Verb</p>
          <p><strong>Synonyms:</strong> estudiar, memorizar</p>
          <p><strong>Forms:</strong> aprendo, aprendiste, aprendiendo</p>
          <p><strong>Example:</strong> Estoy tratando de aprender español.</p>
        </div>

        <button className="mt-4 bg-sky-500 text-white py-2 px-6 rounded-lg hover:bg-sky-600 transition">
          Back to Search
        </button>
      </div>
    </div>
  );
}

export default WordDetail;
