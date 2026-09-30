#!/usr/bin/env node
/**
 * Marketplace screens of the mobile app ask for 22 texts the translations table does not have, so the
 * screens show raw keys ("marketplace.read", "marketplace.views" ...).
 *
 *   node scripts/add-i18n-marketplace.js           dry run (default): lists what is missing
 *   node scripts/add-i18n-marketplace.js --apply   inserts the missing rows (INSERT IGNORE, existing rows untouched)
 *
 * Wording was written from how each key is used in the app; a native speaker should read the Arabic once.
 * Never run --apply against production without the owner's go and a fresh backup.
 */
const KEYS = {
  'marketplace.all':            ['All', 'الكل'],
  'marketplace.book':           ['Book', 'كتاب'],
  'marketplace.bundle':         ['Bundle', 'حزمة'],
  'marketplace.bundles':        ['Bundles', 'الحزم'],
  'marketplace.bundlesEmpty':   ['No bundles yet', 'لا توجد حزم بعد'],
  'marketplace.buy':            ['Buy', 'شراء'],
  'marketplace.categories':     ['Categories', 'التصنيفات'],
  'marketplace.checkoutComing': ['Checkout is coming soon', 'الدفع قادم قريبًا'],
  'marketplace.empty':          ['Nothing here yet', 'لا يوجد شيء هنا بعد'],
  'marketplace.lessons':        ['Lessons', 'الدروس'],
  'marketplace.libraryEmpty':   ['Your library is empty', 'مكتبتك فارغة'],
  'marketplace.noContent':      ['This book has no content yet', 'لا يحتوي هذا الكتاب على محتوى بعد'],
  'marketplace.read':           ['Read', 'اقرأ'],
  'marketplace.searchHint':     ['Search books', 'ابحث عن كتب'],
  'marketplace.startReading':   ['Start reading', 'ابدأ القراءة'],
  'marketplace.teacher':        ['Teacher', 'المعلم'],
  'marketplace.teachers':       ['Teachers', 'المعلمون'],
  'marketplace.teachersEmpty':  ['No teachers yet', 'لا يوجد معلمون بعد'],
  'marketplace.units':          ['Units', 'الوحدات'],
  'marketplace.views':          ['Views', 'المشاهدات'],
  'marketplace.wishlist':       ['Wishlist', 'المفضلة'],
  'marketplace.wishlistEmpty':  ['Your wishlist is empty', 'قائمة المفضلة فارغة'],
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
