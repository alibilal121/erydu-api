#!/usr/bin/env node
/**
 * Home screen ("Today" tab) wording that the translations table overrides with shorter text:
 *   today.gatesPassed  "Gates passed"  -> needs the numbers: "{n} of {total} gates"
 *   today.try*         "Try Radio" ... -> the app's descriptions ("Listen to a short episode")
 *
 *   node scripts/fix-i18n-today-keys.js           dry run (default)
 *   node scripts/fix-i18n-today-keys.js --apply   updates ONLY rows that still hold the old value
 *
 * A row someone edited since is left alone. Back up first; --apply needs the owner's go.
 */
const FIXES = [
  ['en', 'today.gatesPassed', 'Gates passed', '{n} of {total} gates'],
  ['en', 'today.tryHearIt', 'Try Hear it', 'Train your ear with real words'],
  ['en', 'today.tryMatch', 'Try Match', 'Beat the clock matching words'],
  ['en', 'today.tryRadio', 'Try Radio', 'Listen to a short episode'],
  ['en', 'today.trySideQuest', 'Try Side Quest', 'Take on a quick side quest'],
  ['en', 'today.trySpeaking', 'Try Speaking', 'Record yourself and get feedback'],
  ['ar', 'today.gatesPassed', 'البوابات التي تم اجتازها', '{n} من {total} بوابات'],
  ['ar', 'today.tryHearIt', 'جرّب الاستماع', 'درّب أذنك على كلمات حقيقية'],
  ['ar', 'today.tryMatch', 'جرّب المطابقة', 'طابق الكلمات قبل انتهاء الوقت'],
  ['ar', 'today.tryRadio', 'جرّب الراديو', 'استمع إلى حلقة قصيرة'],
  ['ar', 'today.trySideQuest', 'جرّب مهمة جانبية', 'خذ مهمة جانبية سريعة'],
  ['ar', 'today.trySpeaking', 'جرّب التحدث', 'سجّل صوتك واحصل على ملاحظات'],
];

async function main() {
  const apply = process.argv.includes('--apply');
  const db = require('../config/database');
  let n = 0;
  for (const [lang, key, oldV, newV] of FIXES) {
    const [rows] = await db.query('SELECT trans_value FROM translations WHERE lang_code = ? AND trans_key = ?', [lang, key]);
    if (!rows.length) { console.log(`  ${lang} ${key}: no row (skipped)`); continue; }
    if (rows[0].trans_value !== oldV) { console.log(`  ${lang} ${key}: already changed (left alone)`); continue; }
    n++;
    console.log(`  ${lang} ${key}: "${oldV}" -> "${newV}"`);
    if (apply) await db.query('UPDATE translations SET trans_value = ? WHERE lang_code = ? AND trans_key = ? AND trans_value = ?', [newV, lang, key, oldV]);
  }
  console.log(`${n} row(s) ${apply ? 'updated' : 'would be updated'}.${apply ? '' : ' Dry run - nothing written.'}`);
}

module.exports = { FIXES };
if (require.main === module) main().then(() => process.exit(0)).catch((e) => { console.error(e.message); process.exit(1); });
