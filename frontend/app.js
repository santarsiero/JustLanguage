// app.js

// ----- Global State -----
const state = {
    userName: null,
    sourceLang: 'en',
    targetLang: null,
    mode: 'multiple-choice',
    direction: 'en-to-tl',
    dictEN: [],
    dictTL: [],
    currentIndex: null,
    currentEntry: null,
    ready: false,
  };
  
  const LANGS = {
    es: 'Spanish',
    fr: 'French',
    it: 'Italian',
    pt: 'Portuguese',
    de: 'German',
    nl: 'Dutch',
  };
  
  const SCREENS = {
    startup: document.getElementById('startup-overlay'),
    home: document.getElementById('home-screen'),
    game: document.getElementById('game-screen'),
    settings: document.getElementById('settings-overlay'),
    info: document.getElementById('info-screen'),
  };
  
  // ----- Utilities -----
  function showScreen(screen) {
    for (let k in SCREENS) {
      SCREENS[k].classList.add('hidden');
    }
    screen.classList.remove('hidden');
    if (screen === SCREENS.settings || screen === SCREENS.startup || screen === SCREENS.info) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
  function capitalize(word) {
    if (!word) return '';
    return word[0].toUpperCase() + word.slice(1);
  }
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function normalize(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function wait(ms) {
    return new Promise(res => setTimeout(res, ms));
  }
  function focusFirstInput(container) {
    const inp = container.querySelector('input,select,button');
    if (inp) inp.focus();
  }
  
  // ----- Data Loading -----
  async function loadDictionary(lang) {
    const res = await fetch(`/data/dictionary_${lang}_final.json`);
    return await res.json();
  }
  
  // ----- Startup Overlay -----
  const startupForm = document.getElementById('startup-form');
  const userNameInput = document.getElementById('user-name');
  const targetLangSelect = document.getElementById('target-lang');
  const startupContinue = document.getElementById('startup-continue');
  
  function validateStartup() {
    const name = userNameInput.value.trim();
    const lang = targetLangSelect.value;
    startupContinue.disabled = !name || !lang;
  }
  userNameInput.addEventListener('input', validateStartup);
  targetLangSelect.addEventListener('input', validateStartup);
  
  // On submit, load dictionaries and transition to Home
  startupForm.addEventListener('submit', async e => {
    e.preventDefault();
    state.userName = capitalize(userNameInput.value.trim().slice(0, 20));
    state.targetLang = targetLangSelect.value;
    showScreen(SCREENS.startup);
    // Preload both dictionaries
    [state.dictEN, state.dictTL] = await Promise.all([
      loadDictionary('en'),
      loadDictionary(state.targetLang),
    ]);
    showHomeScreen();
  });
  
  // ----- Home Screen -----
  const homeGreeting = document.getElementById('home-greeting');
  const playBtn = document.getElementById('play-btn');
  
  function showHomeScreen() {
    homeGreeting.textContent = `Hi, ${state.userName}! Ready to learn ${LANGS[state.targetLang]}?`;
    showScreen(SCREENS.home);
    playBtn.focus();
  }
  playBtn.addEventListener('click', () => {
    state.mode = 'multiple-choice';
    state.direction = 'en-to-tl';
    showGameScreen();
  });
  
  // ----- Game Screen -----
  const gameScreen = document.getElementById('game-screen');
  const quizTitle = document.getElementById('quiz-title');
  const questionArea = document.getElementById('question-area');
  const homeBtn = document.getElementById('home-btn');
  const settingsBtn = document.getElementById('settings-btn');
  
  homeBtn.addEventListener('click', showHomeScreen);
  settingsBtn.addEventListener('click', () => {
    // Set toggles to current values
    document.querySelector(`input[name="direction"][value="${state.direction}"]`).checked = true;
    document.querySelector(`input[name="mode"][value="${state.mode}"]`).checked = true;
    showScreen(SCREENS.settings);
    focusFirstInput(SCREENS.settings);
  });
  
  // Core quiz logic
  function getEntryPair() {
    // Ensure non-null, non-missing entries
    let idx, en, tl;
    let tries = 0;
    do {
      idx = randomInt(0, state.dictEN.length - 1);
      en = state.dictEN[idx];
      tl = state.dictTL[idx];
      tries++;
      // Very unlikely: skip if either word is missing/null
    } while (
      (!en || !en.word || !tl || !tl.word) &&
      tries < 50
    );
    state.currentIndex = idx;
    state.currentEntry = { en, tl };
    return { en, tl };
  }
  
  function showGameScreen() {
    showScreen(SCREENS.game);
    questionArea.innerHTML = '';
    // Choose a new entry each time
    const { en, tl } = getEntryPair();
    const isEnToTL = state.direction === 'en-to-tl';
    let sourceEntry = isEnToTL ? en : tl;
    let answerEntry = isEnToTL ? tl : en;
    quizTitle.textContent = `Mode: ${capitalize(state.mode.replace('-', ' '))} · ${isEnToTL ? 'English → ' + LANGS[state.targetLang] : LANGS[state.targetLang] + ' → English'}`;
  
    if (state.mode === 'multiple-choice') {
      // --- Multiple Choice Mode ---
      const options = [answerEntry.word];
      // Gather distractors with same POS and not this id
      const samePOS = (isEnToTL ? state.dictTL : state.dictEN).filter(
        e => e && e.word && e.part_of_speech === answerEntry.part_of_speech && e.id !== answerEntry.id
      );
      while (options.length < 4 && samePOS.length) {
        const idx = randomInt(0, samePOS.length - 1);
        const opt = samePOS.splice(idx, 1)[0];
        if (!options.includes(opt.word)) options.push(opt.word);
      }
      // If not enough distractors, randomly fill with other words (edge case)
      while (options.length < 4) {
        let pool = (isEnToTL ? state.dictTL : state.dictEN).filter(e => e && e.word && e.id !== answerEntry.id);
        const randOpt = pool[randomInt(0, pool.length - 1)];
        if (randOpt && !options.includes(randOpt.word)) options.push(randOpt.word);
      }
      shuffle(options);
  
      // Build UI
      questionArea.innerHTML = `
        <div class="quiz-prompt" style="font-size:2.1rem;margin-bottom:2rem;font-weight:700;">
          ${sourceEntry.word}
        </div>
        <div class="quiz-options">
          ${options
            .map(
              (w, i) =>
                `<button class="quiz-option" data-word="${w}" tabindex="0">${w}</button>`
            )
            .join('')}
        </div>
      `;
  
      // Option click handler
      const buttons = questionArea.querySelectorAll('.quiz-option');
      buttons.forEach(btn => {
        btn.addEventListener('click', e => {
          buttons.forEach(b => b.disabled = true);
          const chosen = btn.dataset.word;
          // Correct if normalization matches any form
          const valid = getAllValidAnswers(answerEntry).map(normalize);
          if (valid.includes(normalize(chosen))) {
            btn.classList.add('correct');
            // Add a little playful effect
            btn.style.transform = "scale(1.1)";
          } else {
            btn.classList.add('wrong');
            buttons.forEach(b => {
              if (valid.includes(normalize(b.dataset.word))) {
                b.classList.add('correct');
              }
            });
          }
          setTimeout(showInfoScreen, 700);
        });
      });
    } else if (state.mode === 'flashcard') {
      // --- Flashcard Mode ---
      let revealed = false;
      questionArea.innerHTML = `
        <div class="flashcard" tabindex="0" aria-label="Flip to reveal answer">
          <span class="flash-front" style="font-size:2.25rem">${sourceEntry.word}</span>
          <span class="flash-back" style="display:none;font-size:1.7rem;margin-top:1.1rem">${answerEntry.word}</span>
        </div>
        <div class="flashcard-feedback hidden" style="margin-top:2.4rem;">
          Did you get it correct?
          <button id="flash-yes" class="primary" style="margin:1rem 1rem 0 1rem;">Yes</button>
          <button id="flash-no" class="primary" style="margin:1rem 0 0 1rem;background:#f58e7e;">No</button>
        </div>
      `;
      const flashcard = questionArea.querySelector('.flashcard');
      const feedback = questionArea.querySelector('.flashcard-feedback');
      flashcard.addEventListener('click', () => {
        if (!revealed) {
          flashcard.classList.add('revealed');
          flashcard.querySelector('.flash-back').style.display = '';
          revealed = true;
          feedback.classList.remove('hidden');
        }
      });
      flashcard.addEventListener('keypress', e => {
        if (!revealed && (e.key === "Enter" || e.key === " ")) {
          flashcard.click();
        }
      });
      questionArea.querySelector('#flash-yes').addEventListener('click', showInfoScreen);
      questionArea.querySelector('#flash-no').addEventListener('click', showInfoScreen);
    } else if (state.mode === 'fill-in') {
      // --- Fill-in Mode ---
      questionArea.innerHTML = `
        <div class="quiz-prompt" style="font-size:2.1rem;margin-bottom:2rem;font-weight:700;">
          ${sourceEntry.word}
        </div>
        <div class="fill-in-container">
          <input type="text" id="fill-in-answer" autocomplete="off" placeholder="Type your answer..." />
          <button class="check-btn" id="check-fill-in">Check</button>
          <div class="feedback" id="fill-in-feedback"></div>
        </div>
      `;
      const fillInput = questionArea.querySelector('#fill-in-answer');
      const checkBtn = questionArea.querySelector('#check-fill-in');
      const feedback = questionArea.querySelector('#fill-in-feedback');
      fillInput.focus();
  
      checkBtn.addEventListener('click', () => {
        checkBtn.disabled = true;
        fillInput.disabled = true;
        const userInput = normalize(fillInput.value);
        const valid = getAllValidAnswers(answerEntry).map(normalize);
        if (valid.includes(userInput)) {
          feedback.textContent = "Correct! 🎉";
          feedback.classList.add('success');
          feedback.classList.remove('error');
          setTimeout(showInfoScreen, 800);
        } else {
          feedback.textContent = `Oops! Correct: "${answerEntry.word}"`;
          feedback.classList.remove('success');
          feedback.classList.add('error');
          setTimeout(showInfoScreen, 1300);
        }
      });
      fillInput.addEventListener('keypress', e => {
        if (e.key === "Enter") checkBtn.click();
      });
    }
  }
  
  // ----- Valid Answers Utility (Main/Forms) -----
  function getAllValidAnswers(entry) {
    // Accept main word + any forms (non-null)
    const forms = entry.forms || {};
    return [
      entry.word,
      ...Object.values(forms).filter(f => f && typeof f === "string")
    ];
  }
  
  // ----- Info Screen -----
  const infoScreen = document.getElementById('info-screen');
  const infoContent = document.getElementById('info-content');
  infoScreen.addEventListener('click', showGameScreen);
  
  function showInfoScreen() {
    const { en, tl } = state.currentEntry;
    // Use direction to show which is which
    const isEnToTL = state.direction === 'en-to-tl';
    // Utility to skip if empty
    function section(label, value, className = "") {
      if (!value || (Array.isArray(value) && !value.length)) return "";
      return `<div class="${className}"><span class="label">${label}</span>${Array.isArray(value) ? value.join(", ") : value}</div>`;
    }
    function formSection(formsObj) {
      if (!formsObj || Object.keys(formsObj).length === 0) return "";
      return `<div class="forms"><span class="label">Forms:</span>${Object.entries(formsObj)
        .filter(([k, v]) => v)
        .map(([k, v]) => `${capitalize(k)}: ${v}`)
        .join(", ")}</div>`;
    }
    // Show word + translation
    infoContent.innerHTML = `
      <div class="word-pair">
        ${en.word} <span style="color:#111;font-size:1.2rem;">→</span> ${tl.word}
      </div>
      ${section('Definition:', en.definition_learner, 'definition')}
      ${section('Example:', en.examples && en.examples[0], 'example')}
      ${section('Translation Example:', tl.examples && tl.examples[0], 'example')}
      ${formSection(tl.forms)}
      ${section('Synonyms:', en.synonyms, 'synonyms')}
      ${section('Antonyms:', en.antonyms, 'antonyms')}
      <div style="margin-top:1.5rem;color:#888;font-size:0.95rem;">
        <em>Tap anywhere to continue</em>
      </div>
    `;
    showScreen(SCREENS.info);
  }
  
  // ----- Settings Overlay -----
  const settingsForm = document.getElementById('settings-form');
  const settingsCancel = document.getElementById('settings-cancel');
  settingsForm.addEventListener('submit', e => {
    e.preventDefault();
    // Update mode and direction
    state.direction = settingsForm.elements['direction'].value;
    state.mode = settingsForm.elements['mode'].value;
    showGameScreen();
  });
  settingsCancel.addEventListener('click', () => {
    showScreen(SCREENS.game);
  });
  
  // ----- Keyboard Shortcuts -----
  window.addEventListener('keydown', e => {
    // Escape for closing overlays
    if (e.key === 'Escape') {
      if (!SCREENS.settings.classList.contains('hidden')) showScreen(SCREENS.game);
      if (!SCREENS.info.classList.contains('hidden')) showGameScreen();
    }
  });
  
  // ----- App Bootstrapping -----
  document.addEventListener('DOMContentLoaded', () => {
    showScreen(SCREENS.startup);
    validateStartup();
    focusFirstInput(SCREENS.startup);
  });
  