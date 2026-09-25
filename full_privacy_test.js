const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const JWT_SECRET = process.env.JWT_SECRET || process.env.JWT_SECRET_KEY;
if (!JWT_SECRET) {
  console.error('❌ No JWT_SECRET/JWT_SECRET_KEY in .env');
  process.exit(1);
}

function check(label, actual, expected) {
  const ok = actual === expected;
  console.log(`  ${ok ? '✅' : '❌'} ${label}: ${actual} (expected: ${expected})`);
  return ok;
}

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  });

  console.log('═══════════════════════════════════════════════');
  console.log('PRIVACY END-TO-END TEST');
  console.log('═══════════════════════════════════════════════\n');

  // ─── 1. Find users with privacy settings ───
  const [rows] = await conn.execute(
    `SELECT user_id, setting_key, setting_value FROM user_settings
     WHERE setting_key LIKE 'privacy_%' ORDER BY user_id, setting_key`
  );
  const byUser = {};
  for (const r of rows) {
    byUser[r.user_id] = byUser[r.user_id] || {};
    try { byUser[r.user_id][r.setting_key] = JSON.parse(r.setting_value); }
    catch { byUser[r.user_id][r.setting_key] = r.setting_value; }
  }

  console.log('Users with privacy settings:');
  for (const uid of Object.keys(byUser)) {
    console.log(`  user ${uid}:`);
    for (const [k, v] of Object.entries(byUser[uid])) {
      console.log(`    ${k} = ${JSON.stringify(v)}`);
    }
  }
  console.log();

  // ─── 2. Verify no legacy keys remain ───
  const [legacy] = await conn.execute(
    `SELECT COUNT(*) AS n FROM user_settings WHERE setting_key='privacy_show_stats'`
  );
  console.log('Legacy key check:');
  check('legacy privacy_show_stats rows', Number(legacy[0].n), 0);

  // ─── 3. Pick a target with stats=nobody and a different viewer ───
  const nobodyUserId = Object.keys(byUser).find(
    uid => byUser[uid].privacy_who_can_see_stats === 'nobody'
  );

  if (!nobodyUserId) {
    console.log('\n⚠️  No user has who_can_see_stats = nobody. Set it in the app first.');
    console.log('   Then re-run this test.');
    await conn.end();
    return;
  }

  const targetId = Number(nobodyUserId);
  const [viewerRows] = await conn.execute(
    `SELECT id, username FROM users WHERE id != ? LIMIT 1`, [targetId]
  );
  const viewer = viewerRows[0];
  const [targetInfo] = await conn.execute(
    `SELECT id, username FROM users WHERE id = ?`, [targetId]
  );
  const target = targetInfo[0];

  console.log('\nTest setup:');
  console.log(`  Target (has nobody): ${target.id} @${target.username}`);
  console.log(`  Viewer (different):  ${viewer.id} @${viewer.username}\n`);

  // ─── 4. Mint JWT for the viewer ───
  const token = jwt.sign({ userId: viewer.id }, JWT_SECRET, { expiresIn: '5m' });

  // ─── 5. Call the endpoint ───
  const url = `http://localhost:8080/api/social/user/${target.id}`;
  console.log(`GET ${url}`);
  console.log(`  Authorization: Bearer <jwt for user ${viewer.id}>\n`);

  let passed = 0, failed = 0;

  try {
    const res = await axios.get(url, { headers: { Authorization: 'Bearer ' + token } });
    const d = res.data;

    console.log('─── Response ───');
    console.log('  statsVisible:', d.statsVisible);
    console.log('  totalXp:', d.totalXp);
    console.log('  streak:', d.streak);
    console.log('  isSelf:', d.isSelf);
    console.log('  canMessage:', d.canMessage);
    console.log('  streakCalendar.len:', (d.streakCalendar || []).length);
    console.log('  recentAchievements.len:', (d.recentAchievements || []).length);
    console.log('  school.activeSubjects.len:', (d.school?.activeSubjects || []).length);
    console.log('  school.lessonsTotal:', d.school?.lessonsTotal);
    console.log();

    console.log('─── Assertions ───');
    if (check('statsVisible', d.statsVisible, false)) passed++; else failed++;
    if (check('totalXp', d.totalXp, 0)) passed++; else failed++;
    if (check('streak', d.streak, 0)) passed++; else failed++;
    if (check('gems', d.gems, 0)) passed++; else failed++;
    if (check('lessonsCompleted', d.lessonsCompleted, 0)) passed++; else failed++;
    if (check('unitsCompleted', d.unitsCompleted, 0)) passed++; else failed++;
    if (check('achievementsCount', d.achievementsCount, 0)) passed++; else failed++;
    if (check('activeDays', d.activeDays, 0)) passed++; else failed++;
    if (check('isSelf', d.isSelf, false)) passed++; else failed++;
    if (check('streakCalendar.length', (d.streakCalendar || []).length, 0)) passed++; else failed++;
    if (check('recentAchievements.length', (d.recentAchievements || []).length, 0)) passed++; else failed++;
    if (check('school.lessonsTotal', d.school?.lessonsTotal ?? 0, 0)) passed++; else failed++;
  } catch (e) {
    console.log('❌ Request failed:', e.response?.status, e.response?.data || e.message);
    failed++;
  }

  // ─── 6. Test the reverse: isSelf still sees own stats ───
  console.log('\n─── Self-view test (target views themselves) ───');
  const selfToken = jwt.sign({ userId: target.id }, JWT_SECRET, { expiresIn: '5m' });
  try {
    const selfRes = await axios.get(url, { headers: { Authorization: 'Bearer ' + selfToken } });
    const sd = selfRes.data;
    console.log('  statsVisible:', sd.statsVisible);
    console.log('  isSelf:', sd.isSelf);
    if (check('own statsVisible', sd.statsVisible, true)) passed++; else failed++;
    if (check('own isSelf', sd.isSelf, true)) passed++; else failed++;
  } catch (e) {
    console.log('❌ Self-view request failed:', e.response?.status, e.response?.data || e.message);
    failed++;
  }

  console.log('\n═══════════════════════════════════════════════');
  console.log(`RESULT: ${passed} passed, ${failed} failed`);
  if (failed === 0) {
    console.log('🎉 ALL TESTS PASSED — privacy is enforced end-to-end');
  } else {
    console.log('❌ TESTS FAILED — investigate');
  }
  console.log('═══════════════════════════════════════════════');

  await conn.end();
})().catch(e => { console.error('Fatal:', e); process.exit(1); });
