// Contract-first: backend will later implement these shapes exactly.
function randId(prefix) {
    return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
  }
  
  /**
   * @typedef {"mc"|"spell"|"fill"|"flash"} QuestionType
   */
  
  /**
   * @typedef {Object} Question
   * @property {string} id
   * @property {QuestionType} type
   * @property {"en"|"es"} givenLang
   * @property {string} word          // Spanish
   * @property {string} translated    // English
   * @property {number=} correctIndex // for MC
   * @property {string[]=} choicesEn  // MC - English options
   * @property {string[]=} choicesEs  // MC - Spanish options
   * @property {string=} expected     // FITB/spelling
   * @property {Object=} meta
   */
  
  /**
   * Mock generator now; backend will replace. Keep shape stable.
   * @param {{ type: QuestionType, givenLang: "en"|"es", settings:any, sessionId?:string, ballId?:string }} args
   * @returns {Promise<Question>}
   */
  export async function getNextQuestion({ type, givenLang, settings, sessionId = "local", ballId = "default" }) {
    // Minimal bilingual seed; swap with dictionary-driven logic later.
    const word = "aprender";
    const translated = "to learn";
  
    if (type === "mc") {
      return {
        id: randId("q"),
        type,
        givenLang,
        word,
        translated,
        correctIndex: 1, // aligns with choices arrays below
        choicesEn: ["to run", "to learn", "to eat", "to dance"],
        choicesEs: ["correr", "aprender", "comer", "bailar"],
        meta: { sessionId, ballId },
      };
    }
  
    if (type === "spell" || type === "fill") {
      return {
        id: randId("q"),
        type,
        givenLang,
        word,
        translated,
        expected: "aprender", // target entry for FITB/spelling
        meta: { sessionId, ballId },
      };
    }
  
    // flash
    return {
      id: randId("q"),
      type: "flash",
      givenLang,
      word,
      translated,
      meta: { sessionId, ballId },
    };
  }
  