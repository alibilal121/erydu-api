#!/usr/bin/env node
/**
 * Arabic (and English) texts for the lesson screens that were hard-coded in English:
 * the Check / Got it / Continue / Finish button, Play and Slow, the word-bank hints, the finish
 * screen (Next lesson, Back, result, share text) and the out-of-hearts messages.
 *
 * The web app falls back to the English wording in code, so nothing breaks before this runs;
 * after it runs, Arabic learners see Arabic. Existing rows are never touched.
 *
 *   node scripts/add-i18n-lesson-ui.js           dry run (default): lists what is missing
 *   node scripts/add-i18n-lesson-ui.js --apply   inserts the missing rows (INSERT IGNORE)
 *
 * {name} placeholders are filled in by the app and must be identical in both languages.
 */
const KEYS = {
  'lesson.btnCheck':        ['Check', 'تحقق'],
  'lesson.btnContinue':     ['Continue', 'متابعة'],
  'lesson.btnGotIt':        ['Got it', 'فهمت'],
  'lesson.btnFinish':       ['Finish', 'إنهاء'],
  'lesson.nextLesson':      ['Next lesson', 'الدرس التالي'],
  'lesson.backToUnit':      ['Back', 'رجوع'],
  'lesson.lessonResult':    ['Lesson result', 'نتيجة الدرس'],
  'lesson.shareMessage':    ['I scored {correct}/{total} on this lesson!', 'حصلت على {correct}/{total} في هذا الدرس!'],
  'lesson.untitled':        ['Lesson', 'درس'],
  'lesson.videoTitle':      ['Lesson video', 'فيديو الدرس'],
  'lesson.play':            ['Play', 'تشغيل'],
  'lesson.slow':            ['Slow', 'بطيء'],
  'lesson.wordBankHint':    ['Tap words below to build the sentence', 'اضغط على الكلمات في الأسفل لتكوين الجملة'],
  'lesson.wordBank':        ['Word bank', 'الكلمات المتاحة'],
  'lesson.heartsRefillAuto': ['Hearts refill automatically over time.', 'تُعاد القلوب تلقائيًا مع مرور الوقت.'],
  'lesson.heartsRefillFree': ['Hearts refill automatically over time — no XP needed.', 'تُعاد القلوب تلقائيًا مع مرور الوقت — دون الحاجة إلى نقاط خبرة.'],
  'lesson.notEnoughXp':     ['Not enough XP to refill.', 'ليس لديك نقاط خبرة كافية لإعادة الملء.'],
  'lesson.heartsRefilled':  ['Hearts refilled — {xp} XP spent', 'تمت إعادة ملء القلوب — صُرفت {xp} نقطة خبرة'],
  'lesson.refillFailed':    ['Could not refill hearts', 'تعذّرت إعادة ملء القلوب'],
  'lesson.refilling':       ['Refilling…', 'جارٍ إعادة الملء…'],
  'lesson.refillNow':       ['♥ Refill now — {xp} XP', '♥ أعد الملء الآن — {xp} نقطة خبرة'],
  'lesson.waitForHeart':    ['Or wait {time} for your next free heart.', 'أو انتظر {time} للحصول على قلب مجاني جديد.'],
  'lesson.aBit':            ['a bit', 'قليلًا'],
};

async function main() {
  const apply = process.argv.includes('--apply');
  const db = require('../config/database');
  const [rows] = await db.query(
    'SELECT lang_code, trans_key FROM translations WHERE lang_code IN (?) AND trans_key IN (?)',
    [['en', 'ar'], Object.keys(KEYS)]
  );
  const have = new Set(rows.map((r) => `${r.lang_code}:${r.trans_key}`));
  const missing = [];
  for (const [key, [en, ar]] of Object.entries(KEYS)) {
    if (!have.has(`en:${key}`)) missing.push(['en', key, en]);
    if (!have.has(`ar:${key}`)) missing.push(['ar', key, ar]);
  }
  console.log(`${missing.length} missing translation row(s) of ${Object.keys(KEYS).length * 2}:`);
  for (const [lang, key, val] of missing) console.log(`  ${lang}  ${key.padEnd(26)} ${val}`);
  if (!apply) { console.log('\nDry run — nothing written. Re-run with --apply.'); return; }
  let inserted = 0;
  for (const [lang, key, val] of missing) {
    const [r] = await db.query('INSERT IGNORE INTO translations (lang_code, trans_key, trans_value) VALUES (?, ?, ?)', [lang, key, val]);
    inserted += r.affectedRows;
  }
  console.log(`✅ Inserted ${inserted} row(s). Existing rows were not touched.`);
}

module.exports = { KEYS };

if (require.main === module) {
  main().then(() => process.exit(0)).catch((e) => { console.error('❌', e.message); process.exit(1); });
}
