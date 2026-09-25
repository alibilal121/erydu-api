// gateService.js — computes per-gate unlock state and cross-book balance.
//
// Rules:
//   • A book = one subject × one term. Its gates are its published lessons,
//     ordered by unit rank_order, then lesson rank_order, then lesson code.
//   • Within a book: gate 1 is ALWAYS unlocked. Gate i unlocks iff gate i-1
//     is passed. "Passed" = a row in school_lesson_completions with passed=1
//     (written when score >= PASS_THRESHOLD).
//   • Across books: NEVER blocks. Exactly one book — the one with the lowest
//     percentage-complete that is not yet finished — is flagged as the
//     balance target, and its current gate is starred as a soft nudge.
//   • Units and terms are visual labels. They gate nothing.
//
// All state derives from school_lesson_completions. No new tables.

const db = require('../../config/database');

const WAVE_SIZE = 4;              // every 4 gates — used for wave labels only
const PASS_THRESHOLD = 0.70;      // a completion row counts once score >= this
const TERM2_UNLOCK_PERCENT = 0.5; // term 1 must be >= 50% before term 2 opens

// Deterministic fallback rotation, used only when a lesson (and its book)
// have not authored a game_type. Never keyed off subject.
const GAME_ROTATION = ['catcher', 'snake', 'cannon'];

/* ── Admin-configurable adventure settings ─────────────────────
   Stored in game_settings as key/value pairs so the admin panel can
   tune them without a redeploy.
   adventure_cross_book_wave: after every N gates passed in one
   subject, the next gate stays locked until the student also passes
   N gates in some other subject. 0 disables the rule. Default 5.
*/
async function getAdventureSettings() {
  try {
    const [rows] = await db.query(
      "SELECT setting_key, setting_value FROM game_settings WHERE setting_key LIKE 'adventure_%'"
    );
    const m = Object.fromEntries(rows.map(function (r) { return [r.setting_key, r.setting_value]; }));
    const wave = parseInt(m.adventure_cross_book_wave || '5', 10);
    return { cross_book_wave: Number.isFinite(wave) && wave >= 0 ? wave : 5 };
  } catch (e) {
    return { cross_book_wave: 5 };
  }
}

async function passedBySubject(userId) {
  const m = new Map();
  try {
    const sql = 'SELECT t.subject_id AS subject_id, COUNT(DISTINCT c.lesson_id) AS n ' +
                'FROM school_lesson_completions c ' +
                'JOIN school_lessons l ON l.id = c.lesson_id ' +
                'JOIN school_terms t ON t.id = l.term_id ' +
                'WHERE c.user_id = ? AND c.passed = 1 ' +
                'GROUP BY t.subject_id';
    const [rows] = await db.query(sql, [userId]);
    for (const r of rows) m.set(r.subject_id, r.n);
  } catch (e) { /* empty on error */ }
  return m;
}

function bestOtherSubject(passedMap, mySubject) {
  let best = 0;
  for (const entry of passedMap.entries()) {
    if (entry[0] !== mySubject && entry[1] > best) best = entry[1];
  }
  return best;
}

function crossBookCheck(args) {
  const index = args.index, waveSize = args.waveSize, otherBest = args.otherBest;
  if (!waveSize || waveSize <= 0) return null;
  if (index <= 1) return null;
  if ((index - 1) % waveSize !== 0) return null;
  const wave = Math.ceil(index / waveSize);
  const needed = (wave - 1) * waveSize;
  if (otherBest < needed) return { needed: needed };
  return null;
}
const VALID_GAMES = new Set(GAME_ROTATION);

function rotationGame(positionIndex) {
  const n = GAME_ROTATION.length;
  const i = (((positionIndex || 1) - 1) % n + n) % n;
  return GAME_ROTATION[i];
}

/** lesson.game_type → book.default_game_type → position rotation. */
function resolveGameType(lessonGameType, bookDefault, positionIndex) {
  if (lessonGameType && VALID_GAMES.has(lessonGameType)) return lessonGameType;
  if (bookDefault && VALID_GAMES.has(bookDefault)) return bookDefault;
  return rotationGame(positionIndex);
}

/** The student's grade + branch, or nulls when they have not enrolled. */
async function studentCurriculum(userId) {
  const [[cur]] = await db.query(
    'SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1',
    [userId]
  );
  return { gradeId: cur?.grade_id || null, branchId: cur?.branch_id || null };
}

/** Which of these lesson ids has the student passed? */
async function passedLessonIds(userId, lessonIds) {
  const set = new Set();
  if (!lessonIds.length) return set;
  const ph = lessonIds.map(() => '?').join(',');
  const [rows] = await db.query(
    `SELECT lesson_id FROM school_lesson_completions
     WHERE user_id = ? AND passed = 1 AND lesson_id IN (${ph})`,
    [userId, ...lessonIds]
  );
  for (const r of rows) set.add(r.lesson_id);
  return set;
}

/**
 * Flag the single book with the LOWEST percentage-complete that is not yet
 * finished. Percentage, not raw count — a 4-gate book at 1/4 (25%) is further
 * behind than a 40-gate book at 5/40 (12.5%)... and vice versa. Ties break on
 * the larger remaining workload, then on book id so the result is stable
 * between requests.
 *
 * `books` must each expose { id, _total, _passed }. Mutates nothing; returns
 * the winning book id or null.
 */
function pickBalanceTarget(books) {
  let best = null;
  for (const b of books) {
    if (!b._total) continue;                 // empty book — nothing to balance
    if (b._passed >= b._total) continue;     // already finished
    const percent = b._passed / b._total;
    const remaining = b._total - b._passed;
    if (
      best === null ||
      percent < best.percent ||
      (percent === best.percent && remaining > best.remaining) ||
      (percent === best.percent && remaining === best.remaining && String(b.id) < String(best.id))
    ) {
      best = { id: b.id, percent, remaining };
    }
  }
  return best ? best.id : null;
}

// ─────────────────────────────────────────────────────────────
//  resolveBook(userId, bookOrSubjectId)
//  Accepts either a book id or a subject id. A subject id resolves to the
//  first published book of that subject matching the student's grade+branch.
// ─────────────────────────────────────────────────────────────
const BOOK_SELECT = `
  SELECT al.*,
         s.name_en AS subject_name_en,
         s.name_ar AS subject_name_ar,
         s.name_ku AS subject_name_ku,
         s.color   AS subject_color,
         t.code    AS term_code,
         t.name_en AS term_name_en,
         t.name_ar AS term_name_ar,
         t.rank_order AS term_rank
  FROM adventure_locations al
  JOIN school_subjects s ON s.id = al.subject_id
  LEFT JOIN school_terms t ON t.id = al.term_id`;

async function resolveBook(userId, bookOrSubjectId, cur) {
  // 1. Try it as a book id.
  let [[book]] = await db.query(
    `${BOOK_SELECT} WHERE al.id = ? AND al.status = 'published' LIMIT 1`,
    [bookOrSubjectId]
  );
  if (book) return book;

  // 2. Fall back to treating it as a subject id: the first published book of
  //    that subject for the student's grade and branch.
  [[book]] = await db.query(
    `${BOOK_SELECT}
     WHERE al.subject_id = ?
       AND al.status = 'published'
       AND (? IS NULL OR al.grade_id = ?)
       AND (t.branch_id IS NULL OR t.branch_id = ?)
     ORDER BY al.book_order ASC, t.rank_order ASC, al.id ASC
     LIMIT 1`,
    [bookOrSubjectId, cur.gradeId, cur.gradeId, cur.branchId]
  );
  return book || null;
}

// ─────────────────────────────────────────────────────────────
//  gatesForBook(userId, bookOrSubjectId)
//  The full map for one book: units, ordered gates, current gate, progress.
// ─────────────────────────────────────────────────────────────
async function gatesForBook(userId, bookOrSubjectId) {
  const cur = await studentCurriculum(userId);
  const book = await resolveBook(userId, bookOrSubjectId, cur);
  if (!book) return null;

  // Units in the book's term — visual labels only.
  const [units] = await db.query(
    `SELECT id, title_ar, title_en, title_ku, rank_order
     FROM school_units
     WHERE term_id = ?
     ORDER BY rank_order ASC, id ASC`,
    [book.term_id]
  );

  // Gates: published lessons of the term, in unit rank → lesson rank → code.
  const [lessons] = await db.query(
    `SELECT l.id, l.title_ar, l.title_en, l.title_ku,
            l.rank_order, l.unit_id, l.code, l.game_type,
            l.estimated_minutes,
            COALESCE(u.rank_order, 0) AS unit_rank
     FROM school_lessons l
     LEFT JOIN school_units u ON u.id = l.unit_id
     WHERE l.term_id = ? AND l.status = 'published'
     ORDER BY COALESCE(u.rank_order, 0) ASC,
              l.rank_order ASC,
              l.code ASC`,
    [book.term_id]
  );

  const passedSet = await passedLessonIds(userId, lessons.map(l => l.id));

  // Cross-book wave rule (admin-configurable; 0 disables)
  const settings = await getAdventureSettings();
  const passedMap = await passedBySubject(userId);
  const otherBest = bestOtherSubject(passedMap, book.subject_id);

  // Cross-book: is THIS book the one that is furthest behind?
  // Compare on the resolved book.id — bookOrSubjectId may be a subject id.
  const allBooks = await allBooksForUser(userId, cur.gradeId, cur.branchId);
  const thisBookRow = allBooks.find(b => b.id === book.id);
  const isBalanceTarget = !!(thisBookRow && thisBookRow.is_balance_target);

  // Build gates in order. currentGateId = first unlocked-and-unpassed gate.
  const gates = [];
  let currentGateId = null;
  for (let i = 0; i < lessons.length; i++) {
    const l = lessons[i];
    const index = i + 1;
    const passed = passedSet.has(l.id);
    // Gate 1 is always unlocked; every other gate needs its predecessor passed.
    let unlocked = i === 0 ? true : passedSet.has(lessons[i - 1].id);
    let crossBlock = null;
    if (unlocked) {
      crossBlock = crossBookCheck({ index: index, waveSize: settings.cross_book_wave, otherBest: otherBest });
      if (crossBlock) unlocked = false;
    }
    const isNext = !passed && unlocked;

    gates.push({
      lesson_id: l.id,
      index,
      wave: Math.ceil(index / WAVE_SIZE),
      title_en: l.title_en,
      title_ar: l.title_ar,
      title_ku: l.title_ku,
      unit_id: l.unit_id,
      rank_order: l.rank_order,
      code: l.code,
      estimated_minutes: l.estimated_minutes,
      game_type: resolveGameType(l.game_type, book.default_game_type, index),
      passed,
      unlocked,
      // The star is a nudge, never a lock: only the balance target's own
      // current gate wears it.
      starred: isNext && isBalanceTarget,
      blockedBy: unlocked ? null : (crossBlock ? {
        type: 'cross_book_wave',
        required_in_other_subject: crossBlock.needed,
        message_en: 'Pass ' + crossBlock.needed + ' gates in another subject first',
        message_ar: 'اجتز ' + crossBlock.needed + ' بوابة في مادة أخرى أولاً',
      } : {
        type: 'same_book_previous',
        lesson_id: lessons[i - 1].id,
        title_en: lessons[i - 1].title_en,
        title_ar: lessons[i - 1].title_ar,
      }),
    });

    if (!currentGateId && !passed && (unlocked || crossBlock)) currentGateId = l.id;
  }

  // Every gate passed → park the character on the last gate rather than
  // nowhere, so the map never renders a sprite-less book.
  if (!currentGateId && gates.length) {
    currentGateId = gates[gates.length - 1].lesson_id;
  }

  const total = gates.length;
  const passed = gates.filter(g => g.passed).length;
  const percent = total ? Math.round((passed / total) * 100) / 100 : 0;

  // Per-unit roll-up, for the informational COMPLETE (مكتمل) badge.
  const unitsOut = units.map(u => {
    const ug = gates.filter(g => g.unit_id === u.id);
    const up = ug.filter(g => g.passed).length;
    return {
      id: u.id,
      title_ar: u.title_ar,
      title_en: u.title_en,
      title_ku: u.title_ku,
      rank_order: u.rank_order,
      gate_count: ug.length,
      passed_count: up,
      complete: ug.length > 0 && up === ug.length,
    };
  });

  return {
    book: {
      id: book.id,
      code: book.code,
      title_en: book.title_en,
      title_ar: book.title_ar,
      title_ku: book.title_ku,
      subject_id: book.subject_id,
      term_id: book.term_id,
      term_code: book.term_code,
      term_name_en: book.term_name_en,
      term_name_ar: book.term_name_ar,
      book_order: book.book_order,
      accent_color: book.accent_color,
      cover_url: book.cover_url,
      default_game_type: book.default_game_type,
      subject_name_en: book.subject_name_en,
      subject_name_ar: book.subject_name_ar,
      subject_name_ku: book.subject_name_ku,
      subject_color: book.subject_color,
    },
    units: unitsOut,
    gates,
    currentGateId,
    progress: { passed, total, percent, complete: total > 0 && passed >= total },
    balance: {
      is_target: isBalanceTarget,
      wave_size: WAVE_SIZE,
      pass_threshold: PASS_THRESHOLD,
    },
    // Term 2 of the same subject, surfaced as its own book once term 1 is
    // at least half done. Purely an extra door — nothing is locked by it.
    next_term: await nextTermBook(book, percent, cur),
  };
}

// ─────────────────────────────────────────────────────────────
//  nextTermBook(book, percent, cur)
//  The next term of the same subject, if one is published for this student.
//  Returns null when there is no later term.
// ─────────────────────────────────────────────────────────────
async function nextTermBook(book, percent, cur) {
  if (!book.subject_id) return null;

  const [[next]] = await db.query(
    `SELECT al.id, al.title_en, al.title_ar, al.title_ku,
            al.accent_color, al.book_order,
            t.code AS term_code, t.name_en AS term_name_en, t.name_ar AS term_name_ar
     FROM adventure_locations al
     LEFT JOIN school_terms t ON t.id = al.term_id
     WHERE al.subject_id = ?
       AND al.status = 'published'
       AND al.id <> ?
       AND (? IS NULL OR al.grade_id = ?)
       AND (t.branch_id IS NULL OR t.branch_id = ?)
       AND (al.book_order > ? OR (al.book_order = ? AND COALESCE(t.rank_order, 0) > ?))
     ORDER BY al.book_order ASC, t.rank_order ASC
     LIMIT 1`,
    [
      book.subject_id, book.id,
      cur.gradeId, cur.gradeId, cur.branchId,
      book.book_order, book.book_order, book.term_rank || 0,
    ]
  );
  if (!next) return null;

  return {
    id: next.id,
    title_en: next.title_en,
    title_ar: next.title_ar,
    title_ku: next.title_ku,
    accent_color: next.accent_color,
    term_code: next.term_code,
    term_name_en: next.term_name_en,
    term_name_ar: next.term_name_ar,
    // The button shows once term 1 is at least half complete.
    unlocked: percent >= TERM2_UNLOCK_PERCENT,
    unlock_percent: TERM2_UNLOCK_PERCENT,
  };
}

// ─────────────────────────────────────────────────────────────
//  booksSummary(userId, gradeId, branchId)
//  Every book the student can enter, with progress + balance flag.
// ─────────────────────────────────────────────────────────────
async function booksSummary(userId, gradeId, branchId = null) {
  return allBooksForUser(userId, gradeId, branchId);
}

async function allBooksForUser(userId, gradeId, branchId) {
  if (!gradeId) return [];

  const [rows] = await db.query(
    `SELECT
       al.id, al.code, al.title_en, al.title_ar, al.title_ku,
       al.grade_id, al.subject_id, al.term_id, al.book_order,
       al.accent_color, al.cover_url, al.default_game_type,
       s.name_en AS subject_name_en,
       s.name_ar AS subject_name_ar,
       s.color   AS subject_color,
       t.code    AS term_code,
       t.name_en AS term_name_en,
       t.name_ar AS term_name_ar,
       t.rank_order AS term_rank
     FROM adventure_locations al
     JOIN school_subjects s ON s.id = al.subject_id
     LEFT JOIN school_terms t ON t.id = al.term_id
     WHERE al.status = 'published'
       AND al.grade_id = ?
       AND (t.branch_id IS NULL OR t.branch_id = ?)
     ORDER BY al.subject_id, al.book_order, t.rank_order`,
    [gradeId, branchId]
  );

  const termIds = [...new Set(rows.map(r => r.term_id).filter(Boolean))];
  const lessonsByTerm = {};
  const allLessonIds = [];

  if (termIds.length) {
    const ph = termIds.map(() => '?').join(',');
    const [allLessons] = await db.query(
      `SELECT l.id, l.term_id
       FROM school_lessons l
       LEFT JOIN school_units u ON u.id = l.unit_id
       WHERE l.term_id IN (${ph}) AND l.status = 'published'
       ORDER BY COALESCE(u.rank_order, 0) ASC, l.rank_order ASC, l.code ASC`,
      termIds
    );
    for (const l of allLessons) {
      (lessonsByTerm[l.term_id] = lessonsByTerm[l.term_id] || []).push(l.id);
      allLessonIds.push(l.id);
    }
  }

  const passedSet = await passedLessonIds(userId, allLessonIds);

  const out = rows.map(r => {
    const lessonIds = lessonsByTerm[r.term_id] || [];
    const total = lessonIds.length;
    const passed = lessonIds.filter(id => passedSet.has(id)).length;
    const percent = total ? Math.round((passed / total) * 100) / 100 : 0;
    const complete = total > 0 && passed >= total;

    // The current gate of a book is the first lesson, in order, that is not
    // yet passed — its predecessor is passed by definition, so it is unlocked.
    const currentGateId = complete
      ? null
      : (lessonIds.find(id => !passedSet.has(id)) || null);

    return {
      id: r.id,
      code: r.code,
      title_en: r.title_en,
      title_ar: r.title_ar,
      title_ku: r.title_ku,
      grade_id: r.grade_id,
      subject_id: r.subject_id,
      term_id: r.term_id,
      term_code: r.term_code,
      term_name_en: r.term_name_en,
      term_name_ar: r.term_name_ar,
      book_order: r.book_order,
      accent_color: r.accent_color,
      cover_url: r.cover_url,
      default_game_type: r.default_game_type,
      subject_name_en: r.subject_name_en,
      subject_name_ar: r.subject_name_ar,
      subject_color: r.subject_color,
      progress: {
        passed,
        total,
        percent,
        complete,
        current_gate_index: complete ? null : passed + 1,
      },
      currentGateId,
      // Cross-book progression is never blocked.
      unlocked: true,
      // internals for pickBalanceTarget
      _total: total,
      _passed: passed,
    };
  });

  const targetId = pickBalanceTarget(out);
  for (const b of out) {
    b.is_balance_target = (b.id === targetId);
    delete b._total;
    delete b._passed;
  }

  return out;
}

// ─────────────────────────────────────────────────────────────
//  worldTree(userId, gradeId, branchId)
//  Every book with nested units and gates, for the unified Learning Tree.
//  All state derived from school_lesson_completions.
// ─────────────────────────────────────────────────────────────
async function worldTree(userId, gradeId, branchId = null) {
  if (!gradeId) return { books: [] };

  // Base off school_terms so every grade term shows up, published or not.
  // Books with a matching adventure_locations row keep their real id +
  // accent + book_order; empty terms get a synthetic id and zero gates.
  const [rows] = await db.query(`
    SELECT
      COALESCE(al.id, CONCAT('book-', t.id))              AS book_id,
      COALESCE(al.title_en, CONCAT(s.name_en, ' · ', t.name_en)) AS book_title_en,
      COALESCE(al.title_ar, CONCAT(s.name_ar, ' · ', t.name_ar)) AS book_title_ar,
      t.subject_id                                        AS subject_id,
      t.id                                                AS term_id,
      COALESCE(al.book_order, t.rank_order)               AS book_order,
      COALESCE(al.accent_color, s.color, '#B8862F')       AS accent_color,
      al.default_game_type                                AS default_game_type,
      s.name_en        AS subject_name_en,
      s.name_ar        AS subject_name_ar,
      s.color          AS subject_color,
      t.code           AS term_code,
      t.name_en        AS term_name_en,
      t.name_ar        AS term_name_ar,
      t.rank_order     AS term_rank,
      u.id             AS unit_id,
      u.title_en       AS unit_title_en,
      u.title_ar       AS unit_title_ar,
      u.rank_order     AS unit_rank,
      l.id             AS lesson_id,
      l.title_en       AS lesson_title_en,
      l.title_ar       AS lesson_title_ar,
      l.rank_order     AS lesson_rank,
      l.code           AS lesson_code,
      l.game_type      AS lesson_game_type
    FROM school_terms t
    JOIN school_subjects s ON s.id = t.subject_id
    LEFT JOIN adventure_locations al
           ON al.term_id = t.id AND al.status = 'published'
    LEFT JOIN school_lessons l
           ON l.term_id = t.id AND l.status = 'published'
    LEFT JOIN school_units u ON u.id = l.unit_id
    WHERE t.grade_id = ?
      AND (t.branch_id IS NULL OR t.branch_id = ?)
    ORDER BY t.subject_id, t.rank_order,
             COALESCE(u.rank_order, 0), l.rank_order, l.code
  `, [gradeId, branchId]);

  const lessonIds = [...new Set(rows.map(r => r.lesson_id).filter(Boolean))];
  const passedSet = await passedLessonIds(userId, lessonIds);

  // Cross-book wave rule (admin-configurable; 0 disables)
  const treeSettings = await getAdventureSettings();
  const passedBySubjMap = await passedBySubject(userId);

  // Group → books → units → gates
  const bookMap = new Map();
  for (const r of rows) {
    if (!bookMap.has(r.book_id)) {
      bookMap.set(r.book_id, {
        id: r.book_id,
        title_en: r.book_title_en,
        title_ar: r.book_title_ar,
        subject_id: r.subject_id,
        subject_name_en: r.subject_name_en,
        subject_name_ar: r.subject_name_ar,
        subject_color: r.subject_color,
        accent_color: r.accent_color,
        default_game_type: r.default_game_type,
        term_id: r.term_id,
        term_code: r.term_code,
        term_name_en: r.term_name_en,
        term_name_ar: r.term_name_ar,
        book_order: r.book_order,
        _units: new Map(),
        units: [],
        gates: [],
        total: 0,
        passed: 0,
      });
    }
    const book = bookMap.get(r.book_id);

    if (r.unit_id && !book._units.has(r.unit_id)) {
      book._units.set(r.unit_id, {
        id: r.unit_id,
        title_en: r.unit_title_en,
        title_ar: r.unit_title_ar,
        rank_order: r.unit_rank,
        gates: [],
      });
    }

    if (r.lesson_id) {
      book.total++;
      const p = passedSet.has(r.lesson_id);
      if (p) book.passed++;
      const gate = {
        lesson_id: r.lesson_id,
        title_en: r.lesson_title_en,
        title_ar: r.lesson_title_ar,
        unit_id: r.unit_id,
        rank_order: r.lesson_rank,
        code: r.lesson_code,
        index: book.total,
        game_type: resolveGameType(r.lesson_game_type, r.default_game_type, book.total),
        passed: p,
      };
      book.gates.push(gate);
      if (r.unit_id) book._units.get(r.unit_id).gates.push(gate);
    }
  }

  // Sequential unlock + current gate within each book.
  for (const book of bookMap.values()) {
    book.currentGateId = null;
    const mySubject = book.subject_id;
    const otherBest = bestOtherSubject(passedBySubjMap, mySubject);
    for (let i = 0; i < book.gates.length; i++) {
      const g = book.gates[i];
      let unlocked = i === 0 ? true : book.gates[i - 1].passed;
      g.starred = false;
      let crossBlock = null;
      if (unlocked) {
        crossBlock = crossBookCheck({
          index: i + 1,
          waveSize: treeSettings.cross_book_wave,
          otherBest: otherBest,
        });
        if (crossBlock) unlocked = false;
      }
      g.unlocked = unlocked;
      if (!passedSet.has(g.lesson_id) && crossBlock) {
        g.blockedBy = {
          type: 'cross_book_wave',
          required_in_other_subject: crossBlock.needed,
          message_en: 'Pass ' + crossBlock.needed + ' gates in another subject first',
          message_ar: 'اجتز ' + crossBlock.needed + ' بوابة في مادة أخرى أولاً',
        };
      } else if (!unlocked && i > 0) {
        g.blockedBy = {
          type: 'same_book_previous',
          lesson_id: book.gates[i - 1].lesson_id,
          title_en: book.gates[i - 1].title_en,
          title_ar: book.gates[i - 1].title_ar,
        };
      } else {
        g.blockedBy = null;
      }
      if (!book.currentGateId && !g.passed && (unlocked || crossBlock)) book.currentGateId = g.lesson_id;
    }
    if (!book.currentGateId && book.gates.length) {
      book.currentGateId = book.gates[book.gates.length - 1].lesson_id;
    }

    book.units = [...book._units.values()].map(u => ({
      ...u,
      gate_count: u.gates.length,
      passed_count: u.gates.filter(g => g.passed).length,
      complete: u.gates.length > 0 && u.gates.every(g => g.passed),
    }));
    delete book._units;

    book.percent = book.total > 0 ? Math.round((book.passed / book.total) * 100) / 100 : 0;
    book.complete = book.total > 0 && book.passed >= book.total;
    book._total = book.total;
    book._passed = book.passed;
  }

  const books = [...bookMap.values()];
  const targetId = pickBalanceTarget(books);
  for (const b of books) {
    b.is_balance_target = (b.id === targetId);
    delete b._total;
    delete b._passed;
    // Star the balance target's current gate — the same soft nudge the
    // BookMap shows, so the two views agree.
    if (b.is_balance_target && b.currentGateId) {
      const g = b.gates.find(x => x.lesson_id === b.currentGateId);
      if (g && !g.passed) g.starred = true;
    }
  }

  return { books, settings: { cross_book_wave: treeSettings.cross_book_wave } };
}

/**
 * enrichTreeWithQuestions — attaches each gate's authored questions and its
 * resolved game_type so the tree can render exactly what the battle will ask.
 * One lesson = one gate = one battle.
 */
async function enrichTreeWithQuestions(tree) {
  if (!tree || !Array.isArray(tree.books)) return tree;
  const lessonIds = [];
  const collect = (g) => { if (g && g.lesson_id) lessonIds.push(g.lesson_id); };
  for (const b of tree.books) {
    for (const u of (b.units || [])) for (const g of (u.gates || [])) collect(g);
    for (const g of (b.gates || [])) collect(g);
  }
  if (!lessonIds.length) return tree;
  const ph = lessonIds.map(() => '?').join(',');
  const [rows] = await db.query(
    `SELECT id, game_type, content_json, content_json_published FROM school_lessons WHERE id IN (${ph})`,
    lessonIds
  );
  const byId = new Map();
  for (const r of rows) {
    let cj;
    try {
      const raw = r.content_json_published || r.content_json;
      cj = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
    } catch { cj = {}; }
    const blocks = Array.isArray(cj.blocks) ? cj.blocks : [];
    const questions = [];
    for (const b of blocks) {
      if (b.type === 'custom.trueFalse') {
        const p = b.props || {};
        if (p.question && typeof p.answer === 'boolean') {
          questions.push({ kind: 'tf', text: String(p.question), ok: !!p.answer });
        }
      } else if (b.type === 'custom.quiz') {
        const p = b.props || {};
        if (p.question && Array.isArray(p.options) && typeof p.answerIndex === 'number') {
          questions.push({
            kind: 'mcq',
            q: String(p.question),
            correct: String(p.options[p.answerIndex] || ''),
            wrong: p.options.filter((_, i) => i !== p.answerIndex).map(o => String(o)),
          });
        }
      }
    }
    byId.set(r.id, { game_type: r.game_type || null, questions });
  }
  const attach = (g, bookDefault) => {
    if (!g || !g.lesson_id) return;
    const info = byId.get(g.lesson_id);
    if (!info) return;
    // Resolve game type first (so we know which question kind to keep)
    const pos = g.index || g.rank_order || 1;
    const gameType = g.game_type || resolveGameType(info.game_type, bookDefault, pos);
    g.game_type = gameType;
    // One lesson = one battle: keep only the questions this game will ask.
    // catcher / snake use true-false · cannon uses multiple-choice.
    const wantKind = gameType === 'cannon' ? 'mcq' : 'tf';
    g.questions = info.questions.filter(q => q.kind === wantKind);
    g.question_count = g.questions.length;
  };
  for (const b of tree.books) {
    for (const u of (b.units || [])) for (const g of (u.gates || [])) attach(g, b.default_game_type);
    for (const g of (b.gates || [])) attach(g, b.default_game_type);
  }
  return tree;
}

module.exports = {worldTree, gatesForBook, booksSummary, resolveBook, resolveGameType, pickBalanceTarget, studentCurriculum, WAVE_SIZE, PASS_THRESHOLD, TERM2_UNLOCK_PERCENT, enrichTreeWithQuestions };
