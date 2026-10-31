const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const svc = require('../../services/adventure/adventureService');
const gateSvc = require('../../services/adventure/gateService');
const heartsSvc = require('../../services/heartsService');
const db  = require('../../config/database');
const unitsSvc = require('../../services/adventure/unitsService');

// EVERY route below is authenticated, and every one of them reads the
// student's identity through uid(req) — never req.user.id, never a 'guest'
// fallback. A gate win credited to the wrong id silently corrupts progress,
// so there is exactly one way to ask who the caller is.
router.use(auth);

function uid(req) {
  const id = req.user && req.user.userId;
  if (id === undefined || id === null || id === '') {
    const err = new Error('Unauthenticated');
    err.status = 401;
    throw err;
  }
  return id;
}

const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[adventure]', e.message);
  res.status(e.status || 400).json({ error: e.message });
});

// ── Enrollment gate ──
async function requireEnrollment(req, res) {
  const [cur] = await db.query(
    `SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1`,
    [uid(req)]
  );
  if (!cur.length || !cur[0].grade_id) {
    res.status(403).json({
      needs_enrollment: true,
      message: 'Please pick your grade first',
    });
    return null;
  }
  return cur[0];
}

// ═══════════════════════════════════════════════════════════════════
//  THE FOUR GATE ENDPOINTS
//  All four are authenticated and all four derive state from
//  school_lesson_completions. No progression state lives anywhere else.
// ═══════════════════════════════════════════════════════════════════

// 1. Every book with progress + the single balance flag.
router.get('/books', wrap(async (req, res) => {
  const { gradeId, branchId } = await gateSvc.studentCurriculum(uid(req));
  if (!gradeId) return res.json([]);
  res.json(await gateSvc.booksSummary(uid(req), gradeId, branchId));
}));

// 2. One book: units, ordered gates with passed/unlocked/starred,
//    currentGateId and progress. :bookId accepts a book id OR a subject id.
router.get('/books/:bookId/gates', wrap(async (req, res) => {
  const data = await gateSvc.gatesForBook(uid(req), req.params.bookId);
  if (!data) return res.status(404).json({ error: 'Book not found' });
  res.json(data);
}));

// 3. Every book with nested units and gates — the unified Learning Tree.
router.get('/world-tree', wrap(async (req, res) => {
  const { gradeId, branchId } = await gateSvc.studentCurriculum(uid(req));
  if (!gradeId) return res.json({ books: [] });
  const tree = await gateSvc.worldTree(uid(req), gradeId, branchId);
    res.json(tree);
}));

// (4. GET /gate/:lessonId — the mini-game payload — is defined below.)

router.get('/locations', wrap(async (req, res) => {
  const cur = await requireEnrollment(req, res);
  if (!cur) return;
  const locs = await svc.Locations.list(true, cur.grade_id, cur.branch_id);
  res.json(locs);
}));

router.get('/locations/:id', wrap(async (req, res) => {
  const l = await svc.Locations.get(req.params.id);
  if (!l) return res.status(404).json({ error: 'not found' });
  res.json(l);
}));

// ── Avatars ──
router.get('/avatars/bases',     wrap(async (req, res) => res.json(await svc.Avatars.listBases())));
router.get('/avatars/cosmetics', wrap(async (req, res) => res.json(await svc.Avatars.listCosmetics())));
router.get('/avatars/me',        wrap(async (req, res) => res.json(await svc.Avatars.getUserAvatar(uid(req)))));

router.post('/avatars/select', wrap(async (req, res) => {
  const { base_id } = req.body;
  if (!base_id) return res.status(400).json({ error: 'base_id required' });
  res.json(await svc.Avatars.selectBase(uid(req), base_id));
}));

router.put('/avatars/equip', wrap(async (req, res) => res.json(await svc.Avatars.equip(uid(req), req.body))));

router.post('/avatars/buy', wrap(async (req, res) => {
  const { cosmetic_id } = req.body;
  if (!cosmetic_id) return res.status(400).json({ error: 'cosmetic_id required' });
  res.json(await svc.Avatars.buyCosmetic(uid(req), cosmetic_id));
}));

// ── Progress — gated ──
router.get('/progress', wrap(async (req, res) => {
  const cur = await requireEnrollment(req, res);
  if (!cur) return;
  res.json(await svc.Progress.getOrCreate(uid(req)));
}));

// Record a gate result. The submitted score decides score AND passed;
// the upsert into school_lesson_completions is the only durable write.
router.post('/progress/advance', wrap(async (req, res) => {
  const cur = await requireEnrollment(req, res);
  if (!cur) return;
  const userId = uid(req);
  const lessonId = req.body.lesson_id || null;

  const rawScore = Number(req.body.score);
  if (lessonId && !Number.isFinite(rawScore)) {
    return res.status(400).json({ error: 'score is required and must be a number 0..1' });
  }
  const score = Number.isFinite(rawScore) ? Math.min(1, Math.max(0, rawScore)) : null;

  const result = await svc.Progress.advance(userId, lessonId, score);

  // Log the gate result so adventure-based quests can count it.
  if (lessonId) {
    try {
      await db.query(
        `INSERT INTO activity_logs (user_id, action, details, created_at)
         VALUES (?, 'adventure.finish', ?, NOW())`,
        [userId, JSON.stringify({
          source: 'adventure.gate',
          lesson_id: lessonId,
          score,
          passed: !!(result.gate && result.gate.passed),
          xp_awarded: result.gate ? result.gate.xp_awarded : 0,
        })]
      );
    } catch (e) { console.error('[gate log] failed:', e.message); }
  }
  res.json(result);
}));

router.get('/passport', wrap(async (req, res) => {
  const cur = await requireEnrollment(req, res);
  if (!cur) return;
  res.json(await svc.Progress.passport(uid(req)));
}));

// ── Quests ──
router.get('/quests', wrap(async (req, res) => {
  res.json(await svc.quests.listForUser(uid(req)));
}));

router.post('/quests/:id/claim', wrap(async (req, res) => {
  res.json(await svc.quests.claimQuest(uid(req), req.params.id));
}));

// ── Inventory ──
router.get('/inventory', wrap(async (req, res) => {
  res.json(await svc.quests.getInventory(uid(req)));
}));

// ── Finish session ──

  // Units of a book (chapters of the chosen book)
  router.get('/books/:bookId/units', wrap(async (req, res) => {
    const data = await unitsSvc.Units.getForBook(req.params.bookId, uid(req));
    if (!data) return res.status(404).json({ error: 'book not found' });
    res.json(data);
  }));

// The client reports what it earned; the server bounds it so a crafted
// request can't mint currency. (School lessons call finishSession on the
// server with xp 0 and aren't affected.)
const MAX_SESSION_XP = 50;
const MAX_SESSION_GEMS = 10;
const bounded = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
const finishLimiter = require('express-rate-limit')({
  windowMs: 60 * 60 * 1000,
  max: 120,
  keyGenerator: (req) => 'u' + uid(req),
  message: { error: 'Too many sessions — slow down' },
});
router.post('/finish-session', finishLimiter, wrap(async (req, res) => {
  const { xp = 0, gems = 0, source = 'unknown', lesson_id } = req.body || {};
  res.json(await svc.finishSession(uid(req), {
    xp: bounded(xp, MAX_SESSION_XP),
    gems: bounded(gems, MAX_SESSION_GEMS),
    source: String(source).slice(0, 40),
    lessonId: lesson_id || null,
  }));
}));



// ─── 4. The mini-game payload for one gate ───
// The arcade game a gate runs comes from data (lesson.game_type → book
// default → rotation), never from a hardcoded per-subject mapping.
const { getGatePayload } = require('../../services/adventure/questionPickerService');
router.get('/gate/:lessonId', wrap(async (req, res) => {
  const userId = uid(req);
  const payload = await getGatePayload(req.params.lessonId, String(userId), req.query.book || null);
  if (!payload) return res.status(404).json({ error: 'Lesson not found' });
  res.json(payload);
}));

// Validate native book answers against the same authorized lesson payload.
// This checks the gate only; it does not grant lesson-task XP.
router.post('/gate/:lessonId/check', wrap(async (req, res) => {
  const payload = await getGatePayload(req.params.lessonId, String(uid(req)), req.query.book || null);
  if (!payload) return res.status(404).json({error:'Lesson not found'});
  const body = req.body || {};
  const question = [...(payload.bookPairs || []), ...(payload.bookTasks || [])].find(q => q.id === body.question_id);
  if (!question) return res.status(400).json({error:'Question does not belong to this gate'});
  if (payload.gameType === 'book_math') {
    const result = require('../../services/school/lessonActivityPolicy').grade({quiz:question.quiz}, body.answer);
    const q=question.quiz;
    const expected=q.mode==='radical'?'i√('+q.radicand+')':q.expected[0]+(q.expected[1]<0?' - ':' + ')+Math.abs(q.expected[1])+'i';
    return res.json({isCorrect:result.isCorrect,answer:expected});
  }
  const selected = (payload.bookPairs || []).find(q => q.id === body.answer?.answer_id);
  if (!selected) return res.status(400).json({error:'Answer does not belong to this gate'});
  return res.json({isCorrect:selected.answer===question.answer,answer:question.answer});
}));

// ─── Adventure questions grouped by game type ─────────────────
router.get('/questions', wrap(async (req, res) => {
  const db = require('../../config/database');
  const qs = require('../../services/adventure/questionPickerService');
  const userId = uid(req);

  const [[cur]] = await db.query(
    'SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (!cur || !cur.grade_id) return res.json({ catcher: [], snake: [], cannon: [] });

  const [lessons] = await db.query(`
    SELECT l.id AS lesson_id, l.title_en, l.title_ar, l.rank_order, l.code,
           l.content_json, l.content_json_published,
           al.id AS book_id, al.title_en AS book_title_en, al.title_ar AS book_title_ar,
           s.name_en AS subject_name_en, s.name_ar AS subject_name_ar, s.color AS subject_color
    FROM adventure_locations al
    JOIN school_subjects s ON s.id = al.subject_id
    LEFT JOIN school_terms t ON t.id = al.term_id
    JOIN school_lessons l ON l.term_id = al.term_id AND l.status = 'published'
    WHERE al.status = 'published'
      AND al.grade_id = ?
      AND (t.branch_id IS NULL OR t.branch_id = ?)
    ORDER BY al.subject_id, al.book_order, l.rank_order, l.code
  `, [cur.grade_id, cur.branch_id]);

  const out = { catcher: [], snake: [], cannon: [] };
  for (const l of lessons) {
    let cj;
    try {
      const raw = l.content_json_published || l.content_json;
      cj = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
    } catch { continue; }
    const blocks = Array.isArray(cj.blocks) ? cj.blocks : [];
    let gameType;
    try { gameType = qs.pickGame(l.rank_order || 1); } catch { gameType = 'catcher'; }

    if (gameType === 'cannon') {
      for (const b of blocks) {
        if (b.type === 'custom.quiz') {
          const p = b.props || {};
          if (p.question && Array.isArray(p.options) && typeof p.answerIndex === 'number') {
            out.cannon.push({
              q: String(p.question),
              correct: String(p.options[p.answerIndex] || ''),
              wrong: p.options.filter((_, i) => i !== p.answerIndex).map(o => String(o)),
              lesson_id: l.lesson_id, lesson_title: l.title_en || l.title_ar || l.lesson_id,
              book_id: l.book_id, book_title: l.book_title_en || l.book_title_ar,
              subject_name_en: l.subject_name_en, subject_color: l.subject_color,
            });
          }
        }
      }
    } else {
      for (const b of blocks) {
        if (b.type === 'custom.trueFalse') {
          const p = b.props || {};
          if (p.question && typeof p.answer === 'boolean') {
            out[gameType].push({
              text: String(p.question), ok: p.answer,
              lesson_id: l.lesson_id, lesson_title: l.title_en || l.title_ar || l.lesson_id,
              book_id: l.book_id, book_title: l.book_title_en || l.book_title_ar,
              subject_name_en: l.subject_name_en, subject_color: l.subject_color,
            });
          }
        }
      }
    }
  }
  res.json(out);
}));

// ── Hearts (shared with the school flow via heartsService) ──
router.get('/hearts', wrap(async (req, res) => {
  res.json(await heartsSvc.getHearts(uid(req)));
}));

router.post('/hearts/lose', wrap(async (req, res) => {
  const amount = Math.max(1, Math.min(5, parseInt(req.body?.amount || 1, 10) || 1));
  res.json(await heartsSvc.loseHeart(uid(req), amount));
}));

router.post('/hearts/refill', wrap(async (req, res) => {
  res.json(await heartsSvc.refillHearts(uid(req)));
}));

module.exports = router;
