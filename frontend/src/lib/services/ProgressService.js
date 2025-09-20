const LS_KEY = "jl:answers_mock";

/**
 * Read-only summary of progress from the mock AnswerService events.
 * Shape matches what the UI expects now and what the backend can return later.
 */
export async function getOverview() {
  const raw = localStorage.getItem(LS_KEY);
  const arr = raw ? JSON.parse(raw) : [];
  const total = arr.length;
  const correct = arr.filter(a => a.correct).length;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  return { total, correct, accuracy };
}
