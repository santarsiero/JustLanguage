const LS_KEY = "jl:answers_mock";

/**
 * @param {{sessionId:string, questionId:string, type:"mc"|"spell"|"fill"|"flash", userAnswer?:string, correct:boolean}} evt
 * @returns {Promise<{ok:true, correct:boolean}>}
 */
export async function submitAnswer(evt) {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    arr.push({ ...evt, ts: Date.now() });
    localStorage.setItem(LS_KEY, JSON.stringify(arr));
  } catch {}
  return { ok: true, correct: evt.correct };
}
