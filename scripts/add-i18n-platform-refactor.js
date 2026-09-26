#!/usr/bin/env node
/**
 * Translation keys introduced by the HSK1 pilot + navigation cleanup
 * (daybook-web and daybook-app feat/hsk1-pilot, feat/nav-cleanup).
 * Both apps fall back to English in code, so this is cosmetic, not blocking.
 *
 *   node scripts/add-i18n-platform-refactor.js           dry run (default): lists what is missing
 *   node scripts/add-i18n-platform-refactor.js --apply   inserts missing keys; never overwrites
 */
const KEYS = {
  'nav.learning':        ['Learning', 'التعلّم'],
  'nav.languages':       ['Languages', 'اللغات'],
  'nav.allPractice':     ['All practice', 'كل التمارين'],
  'nav.challenges':      ['Challenges', 'التحديات'],
  'nav.adventureQuests': ['Adventure quests', 'مهام المغامرة'],
  'nav.progress':        ['Progress', 'التقدّم'],
  'nav.dailyQuests':     ['Daily quests', 'المهام اليومية'],
  'nav.community':       ['Community', 'المجتمع'],
  'review.words':        ['Word review', 'مراجعة الكلمات'],
  'review.school':       ['School', 'المدرسة'],
  'review.sessionDone':  ['Review complete', 'اكتملت المراجعة'],
  'review.nothingDue':   ['Nothing to review right now', 'لا يوجد ما تراجعه الآن'],
  'review.nothingDueHint': ['Words you learn in lessons come back here when it is time to practise them.',
                            'الكلمات التي تتعلمها في الدروس تعود إلى هنا عندما يحين وقت مراجعتها.'],
  'review.correct':      ['correct', 'صحيحة'],
  'review.listenPick':   ['Listen and pick the word', 'استمع واختر الكلمة'],
  'review.whatMeans':    ['What does this mean?', 'ماذا يعني هذا؟'],
  'lesson.speakStart':   ['Tap and speak', 'اضغط وتحدّث'],
  'lesson.speakStop':    ['Stop', 'إيقاف'],
  'lesson.speakListening': ['Listening…', 'جارٍ الاستماع…'],
  'lesson.speakHeard':   ['We heard:', 'سمعنا:'],
  'lesson.speakTryAgain': ['try again', 'حاول مرة أخرى'],
  'lesson.speakSkip':    ["Can't speak now — skip", 'لا أستطيع التحدث الآن — تخطَّ'],
  'lesson.speakUnsupported': ["Speaking exercises aren't supported on this device.", 'تمارين التحدث غير مدعومة على هذا الجهاز.'],
  'lesson.speakNoMic':   ['Microphone access is blocked.', 'الوصول إلى الميكروفون محظور.'],
  'lesson.speakFailed':  ["Couldn't hear you just now.", 'لم نتمكن من سماعك الآن.'],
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
  console.log(`${missing.length} missing translation row(s):`);
  for (const [lang, key, val] of missing) console.log(`  ${lang}  ${key.padEnd(24)} ${val}`);
  if (!apply) { console.log('\nDry run — nothing written. Re-run with --apply.'); return; }
  for (const [lang, key, val] of missing) {
    await db.query('INSERT IGNORE INTO translations (lang_code, trans_key, trans_value) VALUES (?, ?, ?)', [lang, key, val]);
  }
  console.log('✅ Inserted.');
}

main().then(() => process.exit(0)).catch((e) => { console.error('❌', e.message); process.exit(1); });
