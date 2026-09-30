#!/usr/bin/env node
/**
 * 25 texts the mobile app asks for that the translations table does not have in English and/or Arabic
 * (found by comparing every key used in lib/ with /api/i18n/translations/{en,ar}). Without a row the
 * Arabic screens show the app's built-in English fallback or the raw key.
 *
 *   node scripts/add-i18n-app-missing-2.js           dry run (default): lists what is missing
 *   node scripts/add-i18n-app-missing-2.js --apply   inserts the missing rows (INSERT IGNORE, existing rows untouched)
 *
 * Wording was written from how each key is used; a native speaker should read the Arabic once.
 * Never run --apply against production without the owner's go and a fresh backup.
 */
const KEYS = {
  'common.error':           ['Something went wrong', 'حدث خطأ ما'],
  'drawer.viewProfile':     ['View profile', 'عرض الملف الشخصي'],
  'notif.today':            ['Today', 'اليوم'],
  'notif.yesterday':        ['Yesterday', 'أمس'],
  'profile.activityGeneric':['Activity', 'نشاط'],
  'profile.pickBranch':     ['Choose your branch', 'اختر فرعك'],
  'profile.pickGrade':      ['Choose your grade', 'اختر صفك'],
  'profile.studyLevel':     ['Study level', 'المرحلة الدراسية'],
  'search.hintMessages':    ['Search your messages', 'ابحث في رسائلك'],
  'search.hintPages':       ['Search pages and features', 'ابحث في الصفحات والميزات'],
  'search.hintPeople':      ['Search people by username', 'ابحث عن أشخاص باسم المستخدم'],
  'search.minChars':        ['Type at least 2 letters to start searching.', 'اكتب حرفين على الأقل لبدء البحث.'],
  'search.noResultsHint':   ['Check the spelling, or try a username or another word.', 'تحقق من الإملاء، أو جرّب اسم مستخدم أو كلمة أخرى.'],
  'search.seeAll':          ['See all', 'عرض الكل'],
  'search.tip':             ['Tip', 'نصيحة'],
  'today.continue':         ['Continue', 'متابعة'],
  'today.demotionZone':     ['Danger zone', 'منطقة الخطر'],
  'today.focus':            ['Today', 'اليوم'],
  'today.focusNext':        ['Focus next', 'التركيز التالي'],
  'today.goodEvening':      ['Good evening', 'مساء الخير'],
  'today.lessonsLeft':      ['{n} more lesson(s) to go', 'تبقّى {n} درس'],
  'today.percentComplete':  ['{n}% complete', 'اكتمل {n}%'],
  'today.promotionZone':    ['Promotion zone', 'منطقة الترقية'],
  'today.safeZone':         ['Keep going', 'واصل التقدم'],
  'today.xpToPass':         ['{n} XP to pass {name}', '{n} نقطة خبرة لتتجاوز {name}'],
};

async function main() {
  const apply = process.argv.includes('--apply');
  const db = require('../config/database');
  const keys = Object.keys(KEYS);
  const [have] = await db.query(
    'SELECT lang_code, trans_key FROM translations WHERE lang_code IN (?) AND trans_key IN (?)',
    [['en', 'ar'], keys]
  );
  const exists = new Set(have.map((r) => `${r.lang_code}|${r.trans_key}`));
  const todo = [];
  for (const k of keys) {
    if (!exists.has(`en|${k}`)) todo.push(['en', k, KEYS[k][0]]);
    if (!exists.has(`ar|${k}`)) todo.push(['ar', k, KEYS[k][1]]);
  }
  for (const [l, k, v] of todo) console.log(`  ${l} ${k} -> ${v}`);
  console.log(`${todo.length} row(s) missing.`);
  if (!apply) { console.log('Dry run - nothing written. Re-run with --apply.'); return; }
  let n = 0;
  for (const [l, k, v] of todo) {
    const [r] = await db.query('INSERT IGNORE INTO translations (lang_code, trans_key, trans_value) VALUES (?, ?, ?)', [l, k, v]);
    n += r.affectedRows;
  }
  console.log(`Inserted ${n} row(s).`);
}

module.exports = { KEYS };
if (require.main === module) main().then(() => process.exit(0)).catch((e) => { console.error(e.message); process.exit(1); });
