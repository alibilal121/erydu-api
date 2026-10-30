const {extractBookQuestions}=require('./bookQuestionSource');
const db = require('../../config/database');
const activityPolicy = require('../school/lessonActivityPolicy');
const chemistryActivities = require('../school/schoolChemistryActivities.json');
const { resolveGameType } = require('./gateService');

// Which arcade game a gate runs is DATA, not a hardcoded per-subject rule:
//   school_lessons.game_type            (the gate says so)
//     ↳ adventure_locations.default_game_type  (the book's house default)
//       ↳ deterministic rotation by position   (nothing authored yet)
// See resolveGameType() in gateService.js — this module reuses it so the
// BookMap tile and the gate payload can never disagree about the game.
const GAMES = ['catcher', 'snake', 'cannon'];

function pickGameByPosition(positionIndex) {
  const idx = (((positionIndex || 1) - 1) % GAMES.length + GAMES.length) % GAMES.length;
  return GAMES[idx];
}

function pickGame(rankOrder) {
  return pickGameByPosition(rankOrder);
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle(arr, seed) {
  const a = arr.slice();
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}

function toTrueFalse(block) {
  const p = block.props || {};
  if (!p.question || typeof p.answer !== 'boolean') return null;
  const text = String(p.question).trim();
  if (!text) return null;
  return { text, ok: p.answer };
}

function toQuiz(block) {
  const p = block.props || {};
  if (!p.question || !Array.isArray(p.options) || typeof p.answerIndex !== 'number') return null;
  const correct = p.options[p.answerIndex];
  if (typeof correct !== 'string' || !correct.trim()) return null;
  const wrong = p.options
    .filter((_, i) => i !== p.answerIndex)
    .map((o) => String(o).trim())
    .filter(Boolean);
  if (wrong.length < 1) return null;
  return { q: String(p.question).trim(), correct: correct.trim(), wrong };
}


/**
 * loadBankQuestions — admin-authored questions from question_bank.
 * Convention: topic = lesson_id · question_type = the game's question kind.
 *   catcher / snake → 'true-false'      →  { text, ok }
 *   cannon          → 'multiple-choice' →  { q, correct, wrong:[] }
 * Returns null when no rows exist, so the caller can fall through to the
 * lesson's own content_json blocks.
 */
async function loadBankQuestions(lessonId, gameType) {
  const qType = gameType === 'cannon' ? 'multiple-choice' : 'true-false';
  const [rows] = await db.query(
    `SELECT question, options, correct_answer
       FROM question_bank
      WHERE topic = ? AND question_type = ?
      ORDER BY created_at ASC`,
    [lessonId, qType]
  );
  if (!rows.length) return null;
  const out = [];
  for (const r of rows) {
    if (gameType === 'cannon') {
      let opts = [];
      try { opts = typeof r.options === 'string' ? JSON.parse(r.options) : (r.options || []); } catch {}
      const correct = String(r.correct_answer || '').trim();
      const wrong = opts.map(String).filter(o => o && o !== correct);
      if (correct && wrong.length) out.push({ q: String(r.question), correct, wrong });
    } else {
      const c = String(r.correct_answer || '').trim().toLowerCase();
      if (!['true', 'false', '1', '0', 'yes', 'no'].includes(c)) continue;
      const ok = c === 'true' || c === '1' || c === 'yes';
      out.push({ text: String(r.question), ok });
    }
  }
  return out.length ? out : null;
}

async function getGatePayload(lessonId, userId, selectedBook = null) {
  const [rows] = await db.query(
    `SELECT l.id, l.title_ar, l.title_en, l.rank_order, l.term_id,
            l.content_json, l.content_json_published,
            l.game_type,
            al.id               AS book_id, t.subject_id,
            al.default_game_type AS book_default_game_type
     FROM school_lessons l
     JOIN school_terms t ON t.id = l.term_id
     JOIN school_student_curriculum sc ON sc.user_id = ?
       AND sc.grade_id = t.grade_id
       AND (t.branch_id IS NULL OR t.branch_id = sc.branch_id)
     LEFT JOIN adventure_locations al
            ON al.term_id = l.term_id AND al.status = 'published'
     WHERE l.id = ? AND l.status = 'published'
       AND (? IS NULL OR al.id = ? OR t.subject_id = ?)
     LIMIT 1`,
    [userId, lessonId, selectedBook, selectedBook, selectedBook]
  );
  if (!rows.length) return null;

  const lesson = rows[0];
  let cj;
  try {
    const raw = lesson.content_json_published;
    cj = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
  } catch (e) {
    console.error('gate: failed to parse content_json for', lessonId, e.message);
    cj = {};
  }

  const blocks = Array.isArray(cj?.blocks) ? cj.blocks : [];
  // Global position of this lesson within its book, for stable rotation
  let positionIndex = lesson.rank_order || 1;
  try {
    const [posRows] = await db.query(`
      SELECT COUNT(*) + 1 AS pos
      FROM school_lessons l2
      LEFT JOIN school_units u2 ON u2.id = l2.unit_id
      WHERE l2.term_id = (SELECT term_id FROM school_lessons WHERE id = ?)
        AND l2.status = 'published'
        AND (
          COALESCE(u2.rank_order, 0) < COALESCE((SELECT u.rank_order FROM school_units u WHERE u.id = (SELECT unit_id FROM school_lessons WHERE id = ?)), 0)
          OR (COALESCE(u2.rank_order, 0) = COALESCE((SELECT u.rank_order FROM school_units u WHERE u.id = (SELECT unit_id FROM school_lessons WHERE id = ?)), 0)
              AND l2.code < (SELECT code FROM school_lessons WHERE id = ?))
        )
    `, [lessonId, lessonId, lessonId, lessonId]);
    if (posRows[0]?.pos) positionIndex = posRows[0].pos;
  } catch {}

  // The gate's own game_type wins; then the book default; then rotation.
  let gameType = resolveGameType(
    lesson.game_type,
    lesson.book_default_game_type,
    positionIndex
  );
  const native = extractBookQuestions(cj, lessonId);
  if (native.math.length || native.pairs.length) {
    const useMath = native.math.length > 0;
    const set = useMath ? native.math : native.pairs;
    const chosen = shuffle(set, hashStr(lessonId + ':' + userId)).slice(0, 4);
    return {
      available: true, unavailableReason: null,
      gameType: useMath ? 'book_math' : 'book_match',
      lessonId, bookId: lesson.book_id || null, gateIndex: positionIndex,
      title: lesson.title_ar || lesson.title_en || lesson.id,
      correctToWin: chosen.length, sourceQuestionCount: set.length,
      bookPairs: useMath ? [] : chosen, bookTasks: useMath ? chosen : [],
    };
  }

  // Share the school's validated question catalogue, including authored
  // physics quizzes and the chemistry set keyed by this exact lesson id.
  const tasks = activityPolicy.catalog(cj, lessonId, chemistryActivities);
  const authoredQuiz = tasks.filter(t => t.quiz?.mode === 'choice').map(t => ({
    q: blocks.find(b => b.id === t.blockId)?.props?.question || blocks.find(b => b.id === t.blockId)?.props?.title || t.title, correct: t.quiz.options[t.quiz.answer],
    wrong: t.quiz.options.filter((_, i) => i !== t.quiz.answer),
  })).filter(q => typeof q.correct === 'string' && q.wrong.length);
  const authoredTF = blocks.filter(b => b.type === 'custom.trueFalse').map(toTrueFalse).filter(Boolean);
  const tfBank = await loadBankQuestions(lessonId, 'catcher');
  const quizBank = await loadBankQuestions(lessonId, 'cannon');
  const quizSet = quizBank || authoredQuiz;
  const tfSet = tfBank || authoredTF;
  // Use the available authored format when the configured arcade format
  // has no questions. Never invent questions or borrow another lesson's set.
  if (gameType === 'cannon' && !quizSet.length && tfSet.length) gameType = 'catcher';
  else if (gameType !== 'cannon' && !tfSet.length && quizSet.length) gameType = 'cannon';
  const title = lesson.title_ar || lesson.title_en || lesson.id;

  if (gameType === 'cannon') {
    let questions = quizSet;
    const seed = hashStr(lessonId + ':' + userId);
    questions = shuffle(questions, seed);
    return {
      available: questions.length > 0,
      unavailableReason: questions.length ? null : 'NO_AUTHORED_QUESTIONS',
      gameType: 'cannon',
      lessonId,
      bookId: lesson.book_id || null,
      gateIndex: positionIndex,
      title,
      correctToWin: 4,
      questions: questions.slice(0, 8),
    };
  }

  // catcher or snake
  let statements = tfSet;
  const seed = hashStr(lessonId + ':' + userId);
  statements = shuffle(statements, seed);
  return {
    available: statements.length > 0,
    unavailableReason: statements.length ? null : 'NO_AUTHORED_QUESTIONS',
    gameType,
    lessonId,
    bookId: lesson.book_id || null,
    gateIndex: positionIndex,
    title,
    correctToWin: 4,
    statements: statements.slice(0, 10),
  };
}

module.exports = { getGatePayload, pickGame, pickGameByPosition };
