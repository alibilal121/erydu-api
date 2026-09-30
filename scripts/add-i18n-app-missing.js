#!/usr/bin/env node
/**
 * English and Arabic texts for keys the mobile app asked for but the translations table does not have
 * (found in a device debug log: "[i18n MISSING] <key> (ar)"). A missing key shows the raw key on screen.
 *
 *   node scripts/add-i18n-app-missing.js           dry run (default): lists what is missing
 *   node scripts/add-i18n-app-missing.js --apply   inserts the missing rows (INSERT IGNORE, existing rows untouched)
 *
 * The wording was written from the key names: a native speaker should read it once before --apply.
 * Never run --apply against production without the owner's go and a fresh backup.
 */
const KEYS = {
  'page.course':            ['Course', 'الدورة'],
  'profile.nextMilestone':  ['Next milestone', 'المحطة التالية'],
  'profile.freezes':        ['Streak freezes', 'تجميد السلسلة'],
  'profile.legendary':      ['Legendary', 'الأسطوري'],
  'profile.radio':          ['Radio', 'الراديو'],
  'profile.account':        ['Account', 'الحساب'],
  'profile.twoFactor':      ['Two-factor authentication', 'المصادقة الثنائية'],
  'profile.twoFactorSub':   ['Add a second step when you sign in', 'أضف خطوة ثانية عند تسجيل الدخول'],
  'profile.streakHistory':  ['Streak history', 'سجل السلسلة'],
  'profile.less':           ['Less', 'أقل'],
  'profile.more':           ['More', 'أكثر'],
  'profile.yourActivity':   ['Your activity', 'نشاطك'],
  'marketplace.library':    ['My library', 'مكتبتي'],
  'search.hintAll':         ['Search people, pages and more', 'ابحث عن أشخاص وصفحات وغيرها'],
  'search.pages':           ['Pages', 'الصفحات'],
  'search.pagesFeatures':   ['Pages and features', 'الصفحات والميزات'],
  'search.guidePeople':     ['People: find friends by name or username', 'الأشخاص: ابحث عن الأصدقاء بالاسم أو اسم المستخدم'],
  'search.guidePages':      ['Pages: jump to any screen in the app', 'الصفحات: انتقل إلى أي شاشة في التطبيق'],
  'search.guideMessages':   ['Messages: find words in your chats', 'الرسائل: ابحث عن كلمات في محادثاتك'],
  'search.whatYouCanSearch': ['What you can search', 'ما الذي يمكنك البحث عنه'],
  'search.quickLinks':      ['Quick links', 'روابط سريعة'],
  'notif.all':              ['All', 'الكل'],
  'notif.unread':           ['Unread', 'غير المقروءة'],
  'notif.social':           ['Social', 'اجتماعية'],
  'notif.system':           ['System', 'النظام'],
  'notif.thisWeek':         ['This week', 'هذا الأسبوع'],
  'notif.earlier':          ['Earlier', 'أقدم'],
  'notif.markRead':         ['Mark as read', 'تحديد كمقروء'],
  'notif.swipeHint':        ['Swipe to dismiss', 'اسحب للإخفاء'],
  'notif.emptyHint':        ['New notifications will appear here', 'ستظهر الإشعارات الجديدة هنا'],
  'notif.allCaughtUp':      ["You're all caught up", 'لا يوجد جديد'],
  'chat.composer.attach':   ['Attach', 'إرفاق'],
  'chat.composer.emoji':    ['Emoji', 'رموز تعبيرية'],
  'chat.composer.send':     ['Send', 'إرسال'],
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
  if (!apply) { console.log('\nDry run - nothing written. Re-run with --apply.'); return; }
  let inserted = 0;
  for (const [lang, key, val] of missing) {
    const [r] = await db.query('INSERT IGNORE INTO translations (lang_code, trans_key, trans_value) VALUES (?, ?, ?)', [lang, key, val]);
    inserted += r.affectedRows;
  }
  console.log(`Inserted ${inserted} row(s). Existing rows were not touched.`);
}

module.exports = { KEYS };

if (require.main === module) {
  main().then(() => process.exit(0)).catch((e) => { console.error(e.message); process.exit(1); });
}
