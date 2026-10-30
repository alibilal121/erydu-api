const express = require('express');
const RewardsConfig = require('../../services/economy/rewardsConfig');
const Economy = require('../../services/economy/economyService');
const router = express.Router();
const auth = require('../../middleware/auth');
const svc = require('../../services/school/studentService');
const gradeAvailability = require('../../services/school/gradeAvailability');
const csvc = require('../../services/school/curriculumService');
const srs = require('../../services/school/srsService');
const activities = require('../../services/school/lessonActivityService');
const db = require('../../config/database');
const { requireDailyLessonSlot } = require('../../services/entitlementService');

// School and language lessons share one quota. Do not spend a free slot for
// nonexistent/unpublished lessons; the ordinary handler still returns 404.
const schoolLessonId = async (req) => {
  const lessonId = req.params.lessonId;
  if (String(lessonId).startsWith('ml_')) return lessonId;
  const [[row]] = await db.query(
    "SELECT id, JSON_UNQUOTE(JSON_EXTRACT(content_json_published, '$.is_placeholder')) AS is_placeholder FROM school_lessons WHERE id = ? AND status = 'published' LIMIT 1",
    [lessonId]
  );
  // Coming-soon entries are visible but must never spend a Free learner's daily lesson.
  return String(row?.is_placeholder) === 'true' ? null : (row?.id || null);
};
const schoolLessonSlot = requireDailyLessonSlot(schoolLessonId, { kind: 'school' });


router.use(auth);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error('[school/student]', e.message);
  res.status(e.status || 400).json({ error: e.message, ...(e.code === 'PRO_REQUIRED' ? { code: e.code, upgrade_url: '/pro' } : {}) });
});

// ── Browse ──
router.get('/grades', wrap(async (req, res) => {
  res.json(await svc.listGrades(req.query.lang || 'ar'));
}));

router.get('/grades/:gradeId/subjects', wrap(async (req, res) => {
  res.json(await svc.listSubjectsForGrade(req.params.gradeId, req.query.lang || 'ar', req.user.userId));
}));

router.get('/grades/:gradeId/subjects/:subjectId/tree', wrap(async (req, res) => {
  res.json(await svc.subjectTree(req.params.gradeId, req.params.subjectId, req.query.lang || 'ar', req.user.userId));
}));

// Continue-lesson widget for the Today dashboard.
// Returns the lesson the user should continue: in-progress first, then
// first unstarted. Returns { kind: 'not_enrolled' } if no grade picked.
router.get('/continue-lesson', wrap(async (req,res)=>{res.setHeader('Cache-Control','private, no-store');res.json(await require('../../services/school/continueLessonService').get(req.user.userId,req.query.lang||'ar',req.user.role));}));

// Offline school packs are a Pro benefit. Online lesson viewing is governed
// separately by the shared daily allowance.
router.get('/offline-access', wrap(async (req, res) => {
  const Subs = require('../../services/subscriptionService');
  const role = req.user.role;
  const staff = ['admin', 'developer', 'teacher'].includes(role);
  const isPro = staff || await Subs.isPro(req.user.userId);
  let validUntil = null;
  if (isPro) {
    // Downloaded school lessons work during a short, bounded offline lease.
    // Never grant a lease past the paid/trial subscription's end.
    const max = Date.now() + 7 * 24 * 3600 * 1000;
    let until = max;
    if (!staff) {
      const row = await Subs.getRow(req.user.userId);
      if (row?.current_period_end) {
        const { getGameSettings } = require('../../utils/gameSettings');
        const settings = await getGameSettings();
        const end = new Date(row.current_period_end).getTime() +
          (row.status === 'past_due' ? settings.pro_grace_days * 86400000 : 0);
        until = Math.min(until, end);
      }
    }
    validUntil = new Date(Math.max(Date.now(), until)).toISOString();
  }
  res.setHeader('Cache-Control', 'private, no-store');
  res.json({
    can_download: isPro, is_pro: isPro, upgrade: !isPro,
    offline_valid_until: validUntil,
  });
}));

// ── Lesson + items ──
// ── Helpers for the mistakes endpoint ──
function _fmtUserAnswer(block, ans, isAr) {
  if (!ans) return isAr ? 'لم تُجب' : 'Not answered';
  if (block.type === 'custom.quiz') return block.props?.options?.[ans.picked] || ('#' + ans.picked);
  if (block.type === 'custom.trueFalse') return ans.picked ? (isAr ? 'صحيح' : 'True') : (isAr ? 'خطأ' : 'False');
  if (block.type === 'custom.matching') {
    const m = ans.matched || {};
    const n = Object.keys(m).length;
    return isAr ? (n + ' زوج') : (n + ' pair' + (n === 1 ? '' : 's'));
  }
  if (block.type === 'custom.writing') return ans.text || (isAr ? '(فارغ)' : '(empty)');
  return JSON.stringify(ans);
}

function _fmtCorrectAnswer(block, isAr) {
  if (block.type === 'custom.quiz') return block.props?.options?.[block.props?.answerIndex] || '—';
  if (block.type === 'custom.trueFalse') return block.props?.answer ? (isAr ? 'صحيح' : 'True') : (isAr ? 'خطأ' : 'False');
  if (block.type === 'custom.matching') return (block.props?.pairs || []).map(p => p.left + ' \u2192 ' + p.right).join(' \u00B7 ');
  if (block.type === 'custom.writing') return block.props?.sample || '—';
  return '—';
}

router.get('/lessons/:lessonId', schoolLessonSlot, wrap(async (req, res) => {
  const opts = { userId: req.user && req.user.userId, role: req.user && req.user.role };
  const lesson = await svc.getLesson(req.params.lessonId, req.query.lang || 'ar', opts);
  if (!lesson) return res.status(404).json({ error: 'lesson not found' });
  if (lesson.__not_purchased) return res.status(403).json({ error: 'Add the book or upgrade to Pro first', code: 'BOOK_NOT_OWNED' });
  res.setHeader('Cache-Control', 'private, no-store');
  res.json(lesson);
}));

router.get('/lessons/:lessonId/activity', wrap(async (req,res)=>{res.setHeader('Cache-Control','private, no-store');res.json(await activities.state(req.user.userId,req.params.lessonId,req.user.role));}));
router.post('/lessons/:lessonId/activity/:taskId', schoolLessonSlot, wrap(async (req,res)=>{res.json(await activities.record(req.user.userId,req.params.lessonId,req.params.taskId,req.body,req.user.role));}));
router.get('/me/book-mistakes', wrap(async (req,res)=>{res.setHeader('Cache-Control','private, no-store');res.json(await activities.mistakes(req.user.userId,req.user.role));}));

// ── Block answers (interactive blocks: quiz, matching, true/false) ──
router.post('/lessons/:lessonId/blocks/:blockId/answer', schoolLessonSlot, wrap(async (req, res) => {
  const userId = req.user.userId;
  const { lessonId, blockId } = req.params;
  const { is_correct, answer_json } = req.body || {};
  if (typeof is_correct !== 'boolean') {
    return res.status(400).json({ error: 'is_correct (boolean) required' });
  }
  const loaded=await activities.load(userId,lessonId,req.user.role);
  const writing=(loaded.content?.blocks||[]).find(b=>b.id===blockId&&b.type==='custom.writing');
  if(writing)return res.json(await require('../../services/school/lessonWrittenReviewService').save(userId,lessonId,blockId,answer_json?.text,req.user.role));
  const task=loaded.tasks.find(t=>t.blockId===blockId&&t.kind==='answer');
  if(task)return res.json(await activities.record(userId,lessonId,task.id,{answer:answer_json},req.user.role));
  const block=(loaded.content?.blocks||[]).find(b=>b.id===blockId);
  const item=(loaded.lesson.items||[]).find(i=>i.id===blockId);
  if(!block&&!item)return res.status(404).json({error:'Block does not belong to this lesson'});
  res.json(await svc.saveBlockAnswer(userId, lessonId, blockId, is_correct, answer_json));
}));

router.get('/lessons/:lessonId/blocks/answered', wrap(async (req, res) => {
  const userId = req.user.userId;
  res.json(await svc.getBlockAnswers(userId, req.params.lessonId));
}));

// ── Attempt logging ──
router.post('/attempts', wrap(async (req, res) => {
  const userId = req.user.userId;
  res.status(201).json(await svc.logAttempt(userId, req.body));
}));

// ── My progress ──
router.get('/me/mastery', wrap(async (req, res) => {
  res.json(await svc.getMyMastery(req.user.userId, req.query.lang || 'ar', { includeUnseen: req.query.all === '1' }));
}));

router.get('/me/official-textbooks', wrap(async (req,res)=>{res.setHeader('Cache-Control','private, no-store');res.json(await require('../../services/school/schoolLibraryService').officialBooks(req.user.userId));}));
router.post('/me/official-textbooks/import', wrap(async (req,res)=>{res.setHeader('Cache-Control','private, no-store');res.json(await require('../../services/school/schoolLibraryService').importOfficialBooks(req.user.userId,req.body?.book_ids));}));

router.get('/me/library-imports', wrap(async (req,res)=>{res.setHeader('Cache-Control','private, no-store');res.json(await require('../../services/school/schoolLibraryService').selection(req.user.userId));}));
router.put('/me/library-imports/:bookId', wrap(async (req,res)=>{res.json(await require('../../services/school/schoolLibraryService').setImported(req.user.userId,req.params.bookId,req.body?.imported));}));

router.get('/me/curriculum', wrap(async (req, res) => {
  res.json(await svc.getMyCurriculum(req.user.userId));
}));

// ── School mistakes for the Practice page ──
// Returns wrong block answers that are still wrong (not since corrected).
// Shape matches /learning/practice/mistakes so the frontend can merge them.
router.get('/me/mistakes', wrap(async (req, res) => {
  const userId = req.user.userId;
  const lang = req.query.lang || 'ar';
  const isAr = lang === 'ar' || lang === 'ku';
  const db = require('../../config/database');

  // Which (lesson, block) pairs has the user EVER gotten right?
  const [fixed] = await db.query(
    'SELECT DISTINCT lesson_id, block_id FROM lesson_block_answers WHERE user_id = ? AND is_correct = 1',
    [userId]
  );
  const fixedSet = new Set(fixed.map(x => x.lesson_id + '::' + x.block_id));

  const [rows] = await db.query(`
    SELECT lba.lesson_id, lba.block_id, lba.answer_json, lba.updated_at,
           l.title_ar, l.title_en, l.code AS lesson_code, l.content_json_published,
           COALESCE(tt.trans_value, te.trans_value) AS lesson_title_translated,
           u.title_ar AS unit_title_ar, u.title_en AS unit_title_en,
           u.code AS unit_code
    FROM lesson_block_answers lba
    JOIN school_lessons l ON l.id = lba.lesson_id
    JOIN school_units u ON u.id = l.unit_id
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.lesson.', l.id, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.lesson.', l.id, '.title') AND te.lang_code = '${require('../../services/school/lang').fbLang(lang)}'
    WHERE lba.user_id = ?
      AND lba.is_correct = 0
      AND l.status = 'published'
      AND l.content_json_published IS NOT NULL
    ORDER BY lba.updated_at DESC
    LIMIT 60
  `, [lang, userId]);

  const out = [];
  for (const r of rows) {
    if (fixedSet.has(r.lesson_id + '::' + r.block_id)) continue;

    let content;
    try {
      content = typeof r.content_json_published === 'string'
        ? JSON.parse(r.content_json_published)
        : r.content_json_published;
    } catch { continue; }

    const block = (content && content.blocks || []).find(b => b.id === r.block_id);
    if (!block) continue;
    if (!['custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.writing'].includes(block.type)) continue;

    // Try to get the real title from the first heading block in the content
    let contentTitle = null;
    const headingBlock = (content.blocks || []).find(b => b.type === 'heading');
    if (headingBlock && headingBlock.content?.[0]?.text) {
      contentTitle = String(headingBlock.content[0].text).trim();
    }

    let userAnswer = null;
    try {
      userAnswer = typeof r.answer_json === 'string' ? JSON.parse(r.answer_json) : r.answer_json;
    } catch { userAnswer = r.answer_json; }

    out.push({
      id: r.lesson_id + '::' + r.block_id,
      source: 'school',
      lesson_id: r.lesson_id,
      block_id: r.block_id,
      lesson_title: r.lesson_title_translated || r.title_ar || r.title_en || contentTitle || r.lesson_code || r.lesson_id,
      unit_title: isAr
        ? (r.unit_title_ar || r.unit_title_en || r.unit_code)
        : (r.unit_title_en || r.unit_title_ar || r.unit_code),
      exercise_type: block.type.replace('custom.', ''),
      question: block.props?.question || block.props?.prompt || block.props?.title || block.id,
      user_answer: _fmtUserAnswer(block, userAnswer, isAr),
      correct_answer: _fmtCorrectAnswer(block, isAr),
      wrong_count: 1,
      last_seen_at: r.updated_at,
      created_at: r.updated_at,
    });
  }

  res.json(out);
}));

// Matching pairs from the student's school lessons.
// Priority: current unit → lessons with matching mistakes → rest of grade.
// Cap at 10 pairs. Returns [] if not enrolled or no matching blocks.
router.get('/me/matching-pairs', wrap(async (req, res) => {
  const userId = req.user.userId;
  const db = require('../../config/database');

  const [enroll] = await db.query(
    'SELECT grade_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (!enroll.length || !enroll[0].grade_id) return res.json([]);

  const [recent] = await db.query(`
    SELECT l.unit_id FROM school_lesson_completions slc
    JOIN school_lessons l ON l.id = slc.lesson_id
    WHERE slc.user_id = ?
    ORDER BY slc.completed_at DESC LIMIT 1
  `, [userId]);
  const currentUnitId = recent[0]?.unit_id || null;

  const [mistakes] = await db.query(
    'SELECT DISTINCT lesson_id FROM lesson_block_answers WHERE user_id = ? AND is_correct = 0',
    [userId]
  );
  const mistakeLessons = new Set(mistakes.map(m => m.lesson_id));

  const [lessons] = await db.query(`
    SELECT l.id, l.unit_id, l.content_json_published
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = ?
      AND l.status = 'published'
      AND l.content_json_published IS NOT NULL
    ORDER BY t.rank_order, u.rank_order, l.rank_order
  `, [enroll[0].grade_id]);

  const all = [];
  for (const l of lessons) {
    let content;
    try {
      content = typeof l.content_json_published === 'string'
        ? JSON.parse(l.content_json_published)
        : l.content_json_published;
    } catch { continue; }

    for (const block of (content.blocks || [])) {
      if (block.type !== 'custom.matching') continue;
      for (const pair of (block.props?.pairs || [])) {
        if (!pair.left || !pair.right) continue;
        let priority = 2;
        if (currentUnitId && l.unit_id === currentUnitId) priority = 0;
        else if (mistakeLessons.has(l.id)) priority = 1;
        all.push({
          left: String(pair.left),
          right: String(pair.right),
          lesson_id: l.id,
          priority,
        });
      }
    }
  }

  all.sort((a, b) => a.priority - b.priority);
  const selected = all.slice(0, 10);

  for (let i = selected.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }

  res.json(selected.map((p, i) => ({
    id: i + 1,
    left: p.left,
    right: p.right,
    lesson_id: p.lesson_id,
  })));
}));

// ── Public: branches for a grade (only grades 11 & 12 have rows) ──
router.get('/branches', wrap(async (req, res) => {
  const gradeId = req.query.grade_id || null;
  const lang = req.query.lang || 'en';
  if (gradeId) await gradeAvailability.assertActive(gradeId);
  res.json(await csvc.Branches.list(gradeId, lang, true));
}));

router.post('/me/enroll', wrap(async (req, res) => {
  const { grade_id, branch_id } = req.body;
  if (!grade_id) return res.status(400).json({ error: 'grade_id required' });
  res.json(await svc.enroll(req.user.userId, grade_id, branch_id || null));
}));


// ── Spaced repetition ──
router.get('/review/due', wrap(async (req, res) => {
  res.json(await srs.getDueReviews(req.user.userId, req.query.lang || 'ar', 30));
}));

router.get('/review/count', wrap(async (req, res) => {
  res.json({ due: await srs.countDue(req.user.userId) });
}));

router.get('/review/next-items/:skillId', wrap(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 10, 30);
  res.json(await srs.getNextItemsForSkill(
    req.user.userId, req.params.skillId, req.query.lang || 'ar', limit
  ));
}));


// ── Finish a school lesson — grants XP + advances adventure ──
router.post('/lessons/:lessonId/finish', schoolLessonSlot, wrap(async (req, res) => {
  const userId = req.user.userId;
  const lessonId = req.params.lessonId;
  const db = require('../../config/database');
  const crypto = require('crypto');
  // A placeholder must not grant XP, become completed, or affect future real content.
  const [[comingSoon]] = await db.query(
    "SELECT id FROM school_lessons WHERE id = ? AND status = 'published' AND JSON_UNQUOTE(JSON_EXTRACT(content_json_published, '$.is_placeholder')) = 'true' LIMIT 1",
    [lessonId]
  );
  if (comingSoon) return res.status(409).json({ error: 'هذا الدرس قيد الإعداد وسيكون متاحًا قريبًا.', code: 'LESSON_COMING_SOON' });

  const taskStats=await activities.assertComplete(userId,lessonId,req.user.role);
  const attempts=taskStats.attempts,correct=taskStats.correct;
  const blockN=attempts,blockC=correct,allN=attempts,allC=correct;
  const __xpAttempt=await RewardsConfig.get('school_block_attempt',5);
  const __xpCorrect=await RewardsConfig.get('school_block_correct',10);
  const __xpStudy=await RewardsConfig.get('school_lesson_study_complete',10);
  const __gemsPer3=await RewardsConfig.get('school_gems_per_3',1);
  const xp=Math.max(0,Number(__xpStudy)||0)+attempts*Math.max(0,Number(__xpAttempt)||0)+correct*Math.max(0,Number(__xpCorrect)||0);
  const gems=Math.floor(correct/3)*Math.max(0,Number(__gemsPer3)||0);
  const score=taskStats.score,passed=score>=0.7?1:0;
  const completionClaim=await activities.claimCompletion(userId,lessonId,{xp,gems,score,passed,total:allN,correct:allC});
  const isFirstFinish=completionClaim.firstFinish;

  // ── 6b. Dashboard integrations ──
  // Three side effects so the finish shows up everywhere it should:
  //   1. learning_events — today's goal counter reads from this
  //   2. learning_progress.last_activity — streak scheduler bumps from this
  //   3. activity_logs — recent activity feed reads from this
  // Wrapped so a dashboard table issue never blocks the lesson finish.
  if (isFirstFinish) try {
    // 1. Today's goal
    await db.query(`
      INSERT INTO learning_events (user_id, event_type, lesson_id, duration_seconds, metadata, created_at)
      VALUES (?, 'lesson_complete', ?, ?, ?, NOW())
    `, [userId, lessonId, 0, JSON.stringify({ source: 'school', score, passed: Boolean(passed) })]);

    // 2. Streak (touch last_activity so the streak rule sees it)
    const [lpRow] = await db.query(
      'SELECT id FROM learning_progress WHERE user_id = ? LIMIT 1',
      [userId]
    );
    if (lpRow.length) {
      await db.query(
        'UPDATE learning_progress SET last_activity = NOW() WHERE user_id = ?',
        [userId]
      );
    } else {
      // No learning_progress row yet — create a minimal one so streaks work.
      await db.query(`
        INSERT INTO learning_progress (user_id, course_id, total_xp, streak, longest_streak, hearts, last_activity, created_at)
        VALUES (?, 'school', 0, 1, 1, 5, NOW(), NOW())
      `, [userId]);
    }

    // 3. Activity feed
    const [lessonRow] = await db.query(
      'SELECT title_en, title_ar FROM school_lessons WHERE id = ?',
      [lessonId]
    );
    const lessonTitle = lessonRow[0]?.title_en || lessonRow[0]?.title_ar || lessonId;
    await db.query(`
      INSERT INTO activity_logs (user_id, action, details, created_at)
      VALUES (?, 'school.lesson_finished', ?, NOW())
    `, [userId, JSON.stringify({
      lesson_id: lessonId,
      lesson_title: lessonTitle,
      score,
      passed: Boolean(passed),
    })]);
  } catch (e) {
    console.warn('[school] dashboard side-effects failed (non-fatal):', e.message);
  }

  // ── 7. Compute next lesson ──
  const [curRows] = await db.query(`
    SELECT l.id, l.unit_id, l.rank_order, u.term_id
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    WHERE l.id = ?
  `, [lessonId]);

  let nextLesson = null;
  let unitSummary = null;

  if (curRows.length) {
    const cur = curRows[0];

    const [sameUnitNext] = await db.query(`
      SELECT l.id, l.title_en, l.title_ar, l.rank_order
      FROM school_lessons l
      WHERE l.unit_id = ? AND l.status = 'published'
        AND (l.rank_order > ? OR (l.rank_order = ? AND l.id > ?))
      ORDER BY l.rank_order ASC, l.id ASC LIMIT 1
    `, [cur.unit_id, cur.rank_order, cur.rank_order, lessonId]);

    if (sameUnitNext.length) {
      nextLesson = { ...sameUnitNext[0], unit_id: cur.unit_id, kind: 'next_lesson' };
    } else {
      const [nextUnitFirst] = await db.query(`
        SELECT l.id, l.title_en, l.title_ar, l.unit_id, l.rank_order
        FROM school_lessons l
        JOIN school_units u ON u.id = l.unit_id
        WHERE u.term_id = ?
          AND u.rank_order > (SELECT rank_order FROM school_units WHERE id = ?)
          AND l.status = 'published'
          AND l.rank_order = (
            SELECT MIN(l2.rank_order) FROM school_lessons l2
            WHERE l2.unit_id = l.unit_id AND l2.status = 'published'
          )
        ORDER BY u.rank_order ASC, l.rank_order ASC LIMIT 1
      `, [cur.term_id, cur.unit_id]);

      if (nextUnitFirst.length) {
        nextLesson = { ...nextUnitFirst[0], kind: 'next_unit' };
      }
    }

    const [unitStats] = await db.query(`
      SELECT
        u.id AS unit_id, u.title_en AS unit_title, u.title_ar AS unit_title_ar,
        (SELECT COUNT(*) FROM school_lessons WHERE unit_id = u.id AND status = 'published') AS total,
        (SELECT COUNT(DISTINCT lesson_id) FROM school_lesson_completions
         WHERE user_id = ? AND lesson_id IN (
           SELECT id FROM school_lessons WHERE unit_id = u.id
         )) AS done
      FROM school_units u
      WHERE u.id = ?
    `, [userId, cur.unit_id]);

    if (unitStats.length) {
      const u = unitStats[0];
      unitSummary = {
        unit_id: u.unit_id,
        unit_title: u.unit_title,
        unit_title_ar: u.unit_title_ar,
        done: Number(u.done),
        total: Number(u.total),
        is_complete: Number(u.done) >= Number(u.total),
      };
    }
  }

  // ── 7b. School notifications ──
  try {
    const notifSvc = require('../../services/notificationService');

    // 1. Missed questions — score below 70%
    if (allN > 0 && score < 0.7) {
      // Fetch the lesson title locally (lessonRow from the earlier try-block is out of scope)
      const [tRow] = await db.query(
        'SELECT title_en, title_ar FROM school_lessons WHERE id = ?',
        [lessonId]
      );
      const lessonName = tRow[0]?.title_en || tRow[0]?.title_ar || lessonId;
      await notifSvc.notify(userId, {
        type: 'school_missed_questions',
        category: 'school',
        templateKey: 'school_missed_questions',
        data: {
          count: allN - allC,
          lesson: lessonName,
          lesson_id: lessonId,
        },
      });
    }

    // 2. Unit complete — celebrate
    if (unitSummary && unitSummary.is_complete) {
      await notifSvc.notify(userId, {
        type: 'school_unit_complete',
        category: 'school',
        templateKey: 'school_unit_complete',
        data: {
          unit: unitSummary.unit_title || unitSummary.unit_id,
        },
      });
    }
  } catch (e) {
    console.warn('[school] notification failed (non-fatal):', e.message);
  }

  // XP and gems are awarded atomically with the first completion above.

  // ── 8b. Adventure — advance only, NO wallet write ──
  let adventureResult = null;
  if (isFirstFinish) {
    const adv = require('../../services/adventure/adventureService');
    adventureResult = await adv.finishSession(userId, { xp: 0, gems: 0, source: 'school.lesson', lessonId });
  }

  res.json({
    ok: true,
    already_completed: !isFirstFinish,
    xp_earned: completionClaim.xpAwarded,
    gems_earned: completionClaim.gemsAwarded,
    score,
    passed: Boolean(passed),
    stats: {
      exercise_attempts: attempts,
      exercise_correct: correct,
      block_answered: blockN,
      block_correct: blockC,
      all_time_total: allN,
      all_time_correct: allC,
    },
    next_lesson: nextLesson,
    unit_summary: unitSummary,
    adventure: adventureResult,
  });
}));

// ── Assessment attempts (student) ──
const assessmentSvc = require('../../services/school/assessmentService');
// Subscription state is checked on the server; history remains accessible.
async function requireMockExamPro(req) {
  await require('../../services/school/mockExamEntitlement').assertPro(req.user.userId, req.user.role);
}


router.get('/assessment-books', wrap(async (req, res) => {
  res.json(await require('../../services/school/assessmentAccess').catalog(req.user.userId, req.query.lang || 'ar'));
}));

router.get('/assessments', wrap(async (req, res) => {
  await requireMockExamPro(req);
  const db = require('../../config/database');
  const lang = req.query.lang || 'ar';
  const userId = req.user.userId;
  const access = require('../../services/school/assessmentAccess');
  const books = await access.catalog(userId, lang);
  // Always derive access from enrollment/purchases; a query cannot grant another grade.
  const list = (await assessmentSvc.list({ status: 'published' }, lang))
    .filter(a => access.eligible(a, books));

  // Per-student numbers (the service counts every student's attempts).
  const ids = list.map(a => a.id);
  const mine = {};
  if (ids.length) {
    const [rows] = await db.query(
      `SELECT assessment_id, COUNT(*) AS attempts,
              SUM(submitted_at IS NOT NULL) AS completed,
              SUM(submitted_at IS NULL) AS in_progress,
              MAX(CASE WHEN submitted_at IS NOT NULL AND max_score > 0 THEN ROUND(100 * score / max_score) END) AS best_percent
       FROM school_assessment_attempts WHERE user_id = ? AND assessment_id IN (?) GROUP BY assessment_id`,
      [userId, ids]);
    for (const r of rows) mine[r.assessment_id] = r;
    const [qc] = await db.query(
      `SELECT assessment_id, SUM(item_count) AS questions FROM school_assessment_blueprints WHERE assessment_id IN (?) GROUP BY assessment_id`, [ids]);
    for (const r of qc) (mine[r.assessment_id] ||= {}).questions = Number(r.questions);
    const [sn] = await db.query(
      `SELECT a.id, COALESCE(NULLIF(s.name_${['ar', 'ku'].includes(lang) ? lang : 'en'}, ''), s.name_en) AS subject_name
       FROM school_assessments a JOIN school_subjects s ON s.id = a.subject_id WHERE a.id IN (?)`, [ids]);
    for (const r of sn) (mine[r.id] ||= {}).subject_name = r.subject_name;
  }
  res.json(list.flatMap(a => {
    const m = mine[a.id] || {};
    return access.bookKeys(a,books).map(book_key => ({
      ...a,
      book_key,
      attempt_count: Number(m.attempts) || 0,
      completed_count: Number(m.completed) || 0,
      in_progress: Number(m.in_progress) > 0,
      best_percent: m.best_percent == null ? null : Number(m.best_percent),
      question_count: Number(a.paper_group_count) || m.questions || 0,
      subject_name: m.subject_name || null,
    }));
  }));
}));

router.post('/assessments/:id/start', wrap(async (req, res) => {
  await requireMockExamPro(req);
  res.json(await assessmentSvc.startAttempt(req.user.userId, req.params.id));
}));

router.get('/assessment-attempts/:id', wrap(async (req, res) => {
  const a = await assessmentSvc.getAttempt(req.params.id, req.query.lang || 'ar');
  if (!a) return res.status(404).json({ error: 'not found' });
  if (a.user_id !== req.user.userId) return res.status(403).json({ error: 'not your attempt' });
  if (!a.submitted_at) await requireMockExamPro(req);
  res.json(a);
}));

router.post('/assessment-attempts/:id/submit', wrap(async (req, res) => {
  const result = await assessmentSvc.submitAttempt(req.params.id, req.body.answers || [], req.user.userId, req.body.lang || req.query.lang || 'ar');
  res.json(result);
}));

// Save answers while the exam is running so a refresh or a dropped connection loses nothing.
router.post('/assessment-attempts/:id/progress', wrap(async (req, res) => {
  res.json(await assessmentSvc.saveProgress(req.params.id, req.user.userId, req.body.answers || []));
}));



// ── User history & skill detail ──
const historySvc = require('../../services/school/userHistoryService');

router.get('/me/assessment-history', wrap(async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  res.json(await historySvc.assessmentHistory(req.user.userId, limit, req.query.lang || 'ar'));
}));

router.get('/skills/:skillId/detail', wrap(async (req, res) => {
  const d = await historySvc.skillDetail(req.user.userId, req.params.skillId, req.query.lang || 'ar');
  if (!d) return res.status(404).json({ error: 'not found' });
  res.json(d);
}));

module.exports = router;
