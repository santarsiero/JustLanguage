// backend/prisma/seed.js (ESM)
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const prisma = new PrismaClient();

/* ---------------- Env & QA knobs ---------------- */
const MODE = process.env.SEED_MODE === 'qa' ? 'qa' : 'full';
const DRY_RUN = String(process.env.DRY_RUN || '').toLowerCase() === 'true';

// QA defaults (tunable via env if you want later)
const QA_LEVELS = parseInt(process.env.QA_LEVELS || '2', 10);
const QA_BALLS_PER_LEVEL = parseInt(process.env.QA_BALLS_PER_LEVEL || '3', 10);
const QA_WORDS_PER_BALL = parseInt(process.env.QA_WORDS_PER_BALL || '15', 10);

// Demo user for QA N/A=100 stats
const SEED_USER_ID = process.env.SEED_USER_ID || 'demo';

/* ---------------- Paths ---------------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..');
const ballsDir = path.resolve(backendRoot, '../balls');
const dictDir = path.resolve(backendRoot, '../dictionary');

const levelsPlanPath = path.join(ballsDir, 'levels_plan.json');       // [{ levelId, levelName, balls:[{ballId, ballName}] }]
const ballsSplitPath = path.join(ballsDir, 'all_balls_split.json');   // array|object, per ballId: { words:[{id}] }
const dictEnPath = path.join(dictDir, 'dictionary_en_final.json');    // { [id]: { word } } or array
const dictEsPath = path.join(dictDir, 'dictionary_es_final.json');    // { [id]: { word } } or array

/* ---------------- Helpers ---------------- */
function mustReadJson(p) {
  if (!fs.existsSync(p)) throw new Error(`Seed file missing: ${p}`);
  const raw = fs.readFileSync(p, 'utf8');
  try { return JSON.parse(raw); } catch (e) { throw new Error(`Invalid JSON in ${p}: ${e.message}`); }
}
function nfc(s) { return s == null ? s : String(s).normalize('NFC').trim(); }

function isNAWordEntry(entry) {
  // entry may be { word: ... } or string; treat null/empty/placeholder-ish as N/A
  const v = entry == null
    ? null
    : typeof entry === 'string'
      ? entry
      : entry.word ?? null;
  const t = nfc(v);
  if (t == null || t === '' || t === '-' || t === '—' || t === '…') return true;
  return false;
}

// Stable IDs (Levels/Balls from plan; Words ball-scoped to allow duplicates across balls)
const toLevelId = (levelIdNum) => `L_${levelIdNum}`;
const toBallId  = (levelIdNum, ballIdNum) => `B_${levelIdNum}_${ballIdNum}`;
const toWordId  = (lang, dictId, levelIdNum, ballIdNum) => `${lang}_${dictId}_B_${levelIdNum}_${ballIdNum}`;

/* ---------------- Normalize inputs ---------------- */
function normalizeBalls(ballsRaw) {
  const map = new Map();
  if (Array.isArray(ballsRaw)) {
    for (const b of ballsRaw) {
      const idNum = String(b.ballId ?? b.id ?? '');
      if (!idNum) continue;
      map.set(idNum, {
        idNum,
        name: b.ballName ?? b.name ?? null,
        words: Array.isArray(b.words) ? b.words : [],
      });
    }
  } else if (ballsRaw && typeof ballsRaw === 'object') {
    for (const [k, b] of Object.entries(ballsRaw)) {
      const idNum = String(b.ballId ?? b.id ?? k);
      map.set(idNum, {
        idNum,
        name: b.ballName ?? b.name ?? null,
        words: Array.isArray(b.words) ? b.words : [],
      });
    }
  }
  return map;
}
function normalizeDict(dictRaw) {
  const map = new Map();
  if (Array.isArray(dictRaw)) {
    for (const e of dictRaw) {
      if (!e || typeof e !== 'object') continue;
      const id = e.id ?? null;
      if (id == null) continue;
      map.set(String(id), e);
    }
  } else if (dictRaw && typeof dictRaw === 'object') {
    for (const [k, e] of Object.entries(dictRaw)) {
      const key = String(e?.id ?? k);
      map.set(key, e);
    }
  }
  return map;
}

/* ---------------- Load ---------------- */
const levelsPlan = mustReadJson(levelsPlanPath);
const ballsSplit = mustReadJson(ballsSplitPath);
const dictEnRaw = mustReadJson(dictEnPath);
const dictEsRaw = mustReadJson(dictEsPath);

const ballMap = normalizeBalls(ballsSplit);
const enMap = normalizeDict(dictEnRaw);
const esMap = normalizeDict(dictEsRaw);

// QA slicing
const levelsSlice = MODE === 'qa' ? levelsPlan.slice(0, QA_LEVELS) : levelsPlan;

/* ---------------- Seed core ---------------- */
async function upsertLevel(tx, id, name, displayOrder) {
  const existing = await tx.level.findUnique({ where: { id } });
  if (!existing) {
    await tx.level.create({ data: { id, name, displayOrder } });
    return 'created';
  }
  if (existing.name !== name || existing.displayOrder !== displayOrder) {
    await tx.level.update({ where: { id }, data: { name, displayOrder } });
    return 'updated';
  }
  return 'noop';
}

async function upsertBall(tx, id, levelId, name, displayOrder) {
  const existing = await tx.ball.findUnique({ where: { id } });
  if (!existing) {
    await tx.ball.create({ data: { id, levelId, name, displayOrder } });
    return 'created';
  }
  if (existing.name !== name || existing.levelId !== levelId || existing.displayOrder !== displayOrder) {
    await tx.ball.update({ where: { id }, data: { name, levelId, displayOrder } });
    return 'updated';
  }
  return 'noop';
}

async function upsertWord(tx, { id, ballId, lang, text, dictId, na }) {
  const meta = na ? { na: true, dictId } : { dictId };
  const data = {
    id,
    ballId,
    lang,
    text,                     // matches schema `text`
    lemma: null,
    pos: null,
    metaJson: JSON.stringify(meta), // schema has String?; we serialize JSON
  };
  const existing = await tx.word.findUnique({ where: { id } });
  if (!existing) {
    await tx.word.create({ data });
    return 'created';
  }
  // Compare minimal fields for update
  const needUpdate =
    existing.ballId !== ballId ||
    existing.lang !== lang ||
    existing.text !== text ||
    (existing.metaJson ?? '') !== data.metaJson;

  if (needUpdate) {
    await tx.word.update({ where: { id }, data });
    return 'updated';
  }
  return 'noop';
}

async function createDemoNaStatsIfQA(tx) {
  if (MODE !== 'qa' || !SEED_USER_ID) return 0;
  // Find N/A words (metaJson contains {"na":true,...})
  const naWords = await tx.word.findMany({
    where: {
      // crude string match is fine since we wrote JSON.stringify({na:true,...})
      metaJson: { contains: '"na":true' },
    },
    select: { id: true },
  });
  let created = 0;
  for (const { id: wordId } of naWords) {
    // unique on (userId, wordId)
    const uniqWhere = { userId_wordId: { userId: SEED_USER_ID, wordId } };
    const existing = await tx.userWordStat.findUnique({ where: uniqWhere }).catch(() => null);
    if (!existing) {
      await tx.userWordStat.create({
        data: {
          userId: SEED_USER_ID,
          wordId,
          points: 100,
          fcContrib: 0,
          timesSeen: 0,
          timesCorrect: 0,
          streak: 0,
        },
      });
      created++;
    }
  }
  return created;
}

/* ---------------- Main ---------------- */
async function main() {
  const t0 = Date.now();
  const totals = {
    levels: { created: 0, updated: 0 },
    balls:  { created: 0, updated: 0 },
    words:  { created: 0, updated: 0, na: 0, missingInDict: 0, filtered: 0 },
    demoStats: { created: 0 },
  };

  console.log('\n=== JustLanguage Seed ===');
  console.log(`Mode: ${MODE} | DRY_RUN: ${DRY_RUN}\n`);

  let levelDisplayOrder = 0;
  for (const lvl of levelsSlice) {
    const levelIdNum = Number(lvl.levelId);
    const levelId = toLevelId(levelIdNum);
    const levelName = nfc(lvl.levelName) || `Level ${levelIdNum}`;

    const ballsInLevel = Array.isArray(lvl.balls) ? lvl.balls : [];

    if (DRY_RUN) {
      totals.levels.created++;
    } else {
      const res = await prisma.$transaction((tx) => upsertLevel(tx, levelId, levelName, levelDisplayOrder));
      if (res === 'created') totals.levels.created++; else if (res === 'updated') totals.levels.updated++;
    }

    let ballDisplayOrder = 0;
    const ballsSlice = MODE === 'qa' ? ballsInLevel.slice(0, QA_BALLS_PER_LEVEL) : ballsInLevel;

    // Per-level transaction to keep writes atomic for its balls+words
    if (DRY_RUN) {
      // Just approximate counts in dry run
      for (const b of ballsSlice) {
        totals.balls.created++;
      }
    } else {
      await prisma.$transaction(async (tx) => {
        for (const b of ballsSlice) {
          const ballIdNum = Number(b.ballId);
          const ballId = toBallId(levelIdNum, ballIdNum);

          const splitBall = ballMap.get(String(ballIdNum));
          if (!splitBall) {
            throw new Error(`levels_plan references missing ballId "${ballIdNum}"`);
          }
          const ballName = nfc(splitBall.name) || nfc(b.ballName) || `Ball ${ballIdNum}`;

          const bRes = await upsertBall(tx, ballId, levelId, ballName, ballDisplayOrder);
          if (bRes === 'created') totals.balls.created++; else if (bRes === 'updated') totals.balls.updated++;
          ballDisplayOrder++;

          // Word refs (shared dict ids for both langs)
          const rawWordRefs = Array.isArray(splitBall.words) ? splitBall.words : [];
          const wordRefs = MODE === 'qa' ? rawWordRefs.slice(0, QA_WORDS_PER_BALL) : rawWordRefs;

          for (const ref of wordRefs) {
            const dictId = ref?.id;
            if (dictId == null) { totals.words.filtered++; continue; }

            // EN
            const enEntry = enMap.get(String(dictId));
            if (!enEntry) { totals.words.missingInDict++; }
            await upsertWordFromEntry(tx, 'en', enEntry, dictId, levelIdNum, ballIdNum, ballId, totals);

            // ES
            const esEntry = esMap.get(String(dictId));
            if (!esEntry) { totals.words.missingInDict++; }
            await upsertWordFromEntry(tx, 'es', esEntry, dictId, levelIdNum, ballIdNum, ballId, totals);
          }
        }

        // QA: create demo N/A=100 stats
        const createdStats = await createDemoNaStatsIfQA(tx);
        totals.demoStats.created += createdStats;
      });
    }

    levelDisplayOrder++;
  }

  // Summary
  const ms = Date.now() - t0;
  console.log('\n=== Seed Summary ===');
  console.log('Levels:', totals.levels);
  console.log('Balls: ', totals.balls);
  console.log('Words: ', totals.words);
  if (MODE === 'qa') console.log('DemoStats:', totals.demoStats);
  console.log('Duration:', ms + 'ms\n');

  if (DRY_RUN) console.log('(Dry run: no database writes were performed.)');

  await prisma.$disconnect();
}

async function upsertWordFromEntry(tx, lang, dictEntry, dictId, levelIdNum, ballIdNum, ballId, totals) {
  const id = toWordId(lang, dictId, levelIdNum, ballIdNum);
  const na = isNAWordEntry(dictEntry);
  const text = na ? '__NA__' : nfc(typeof dictEntry === 'string' ? dictEntry : dictEntry?.word);

  if (text == null || text === '') {
    totals.words.filtered++;
    return;
  }

  const res = await upsertWord(tx, {
    id,
    ballId,
    lang,
    text,
    dictId: String(dictId),
    na,
  });

  if (res === 'created') {
    if (na) totals.words.na++;
    totals.words.created++;
  } else if (res === 'updated') {
    totals.words.updated++;
  }
}

/* ---------------- Run ---------------- */
main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
