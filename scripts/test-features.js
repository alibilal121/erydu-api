#!/usr/bin/env node
/**
 * test-features.js — Full Daybook feature test suite
 *
 * Run:
 *   node scripts/test-features.js
 *
 * Optional env vars:
 *   API_URL=https://realtime.erydu.com/api
 *   TEST_EMAIL=admin@yourdomain.com
 *   TEST_PASSWORD=admin123
 */

const BASE = process.env.API_URL || 'https://realtime.erydu.com/api';
const EMAIL = process.env.TEST_EMAIL || 'admin@yourdomain.com';
const PASSWORD = process.env.TEST_PASSWORD || 'admin123';

let token = '';
let userId = null;
let passed = 0, failed = 0, skipped = 0;
const results = [];

// ── HTTP helper ────────────────────────────────────────
async function req(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (token) opts.headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) opts.body = JSON.stringify(body);
  const r = await fetch(BASE + path, opts);
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data, ok: r.ok };
}

// ── Test runner ────────────────────────────────────────
async function test(name, fn) {
  try {
    const result = await fn();
    if (result === true) {
      passed++;
      console.log(`  ✅ ${name}`);
      results.push({ name, pass: true });
    } else if (result && result.skip) {
      skipped++;
      console.log(`  ⏭️  ${name} — ${result.reason || 'skipped'}`);
      results.push({ name, pass: null, detail: result.reason });
    } else if (result && result.pass) {
      passed++;
      console.log(`  ✅ ${name}${result.detail ? ' — ' + result.detail : ''}`);
      results.push({ name, pass: true, detail: result.detail });
    } else {
      failed++;
      console.log(`  ❌ ${name}${result?.detail ? ' — ' + result.detail : ''}`);
      results.push({ name, pass: false, detail: result?.detail });
    }
  } catch (e) {
    failed++;
    console.log(`  ❌ ${name} — EXCEPTION: ${e.message}`);
    results.push({ name, pass: false, detail: e.message });
  }
}

function section(title) {
  console.log(`\n${title}`);
  console.log('─'.repeat(60));
}

// ═══════════════════════════════════════════════════════
//  SECTIONS
// ═══════════════════════════════════════════════════════

async function testHealth() {
  section('1. HEALTH & AUTH');
  await test('GET /health returns ok', async () => {
    const r = await req('GET', '/health');
    return { pass: r.status === 200 && r.data?.status === 'ok', detail: `status=${r.status}` };
  });
  await test('POST /users/login returns token', async () => {
    const r = await req('POST', '/users/login', { email: EMAIL, password: PASSWORD });
    if (r.status !== 200 || !r.data?.token) return { pass: false, detail: `status=${r.status}` };
    token = r.data.token;
    userId = r.data.user?.id;
    return { pass: true, detail: `user ${userId}` };
  });
  await test('GET /users/profile returns current user', async () => {
    const r = await req('GET', '/users/profile');
    return { pass: r.status === 200 && r.data?.id === userId, detail: `role=${r.data?.role}` };
  });
}

async function testI18n() {
  section('2. I18N / TRANSLATIONS');
  await test('GET /i18n/languages returns 3+', async () => {
    const r = await req('GET', '/i18n/languages');
    return { pass: r.status === 200 && Array.isArray(r.data) && r.data.length >= 3, detail: `${r.data?.length || 0} langs` };
  });
  await test('GET /i18n/translations/ar returns dict', async () => {
    const r = await req('GET', '/i18n/translations/ar');
    const keys = r.data && typeof r.data === 'object' ? Object.keys(r.data).length : 0;
    return { pass: r.status === 200 && keys > 50, detail: `${keys} keys` };
  });
  await test('GET /i18n/translations/fr returns dict', async () => {
    const r = await req('GET', '/i18n/translations/fr');
    const keys = r.data && typeof r.data === 'object' ? Object.keys(r.data).length : 0;
    return { pass: r.status === 200 && keys > 50, detail: `${keys} keys` };
  });
  await test('GET /admin/i18n/stats lists languages', async () => {
    const r = await req('GET', '/admin/i18n/stats');
    return { pass: r.status === 200 && r.data?.languages?.length >= 2, detail: `${r.data?.languages?.length || 0} langs` };
  });
  await test('GET /admin/i18n/translation-settings works', async () => {
    const r = await req('GET', '/admin/i18n/translation-settings');
    return { pass: r.status === 200 && 'translation_auto_enabled' in (r.data || {}), detail: `enabled=${r.data?.translation_auto_enabled}` };
  });
  await test('POST /admin/i18n/translate-one translates', async () => {
    const r = await req('POST', '/admin/i18n/translate-one', { text: 'Hello', from: 'en', to: 'ar' });
    return { pass: r.status === 200 && r.data?.translated, detail: `→ ${r.data?.translated}` };
  });
}

async function testLearning() {
  section('3. LEARNING / COURSES / LESSONS');
  await test('GET /learning/courses returns list', async () => {
    const r = await req('GET', '/learning/courses');
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} courses` };
  });

  let courseId, unitId, lessonId;
  await test('Pick first course', async () => {
    const r = await req('GET', '/learning/courses');
    courseId = r.data?.[0]?.id;
    return { pass: !!courseId, detail: courseId };
  });

  await test('GET /learning/courses/:id/units returns units', async () => {
    if (!courseId) return { skip: true, reason: 'no course' };
    const r = await req('GET', `/learning/courses/${courseId}/units`);
    unitId = r.data?.[0]?.id;
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} units` };
  });

  await test('GET /learning/units/:id/lessons returns lessons with completed flag', async () => {
    if (!unitId) return { skip: true, reason: 'no unit' };
    const r = await req('GET', `/learning/units/${unitId}/lessons`);
    lessonId = r.data?.[0]?.id;
    const hasFlag = r.data?.[0] && 'completed' in r.data[0];
    return { pass: r.status === 200 && hasFlag, detail: `completed flag=${hasFlag}` };
  });

  await test('GET /learning/lessons/:id/exercises returns exercises', async () => {
    if (!lessonId) return { skip: true, reason: 'no lesson' };
    const r = await req('GET', `/learning/lessons/${lessonId}/exercises`);
    return { pass: r.status === 200 && Array.isArray(r.data) && r.data.length > 0, detail: `${r.data?.length || 0} ex` };
  });
}

async function testProgress() {
  section('4. PROGRESS / LESSON ATTEMPTS');
  // Use a lesson id from earlier — best guess
  const lessonId = 'lesson-1-1';

  await test('GET /learning/progress returns row', async () => {
    const r = await req('GET', '/learning/progress');
    return { pass: r.status === 200 && 'total_xp' in (r.data || {}), detail: `xp=${r.data?.total_xp}` };
  });

  await test('POST /learning/progress/attempt/:id saves', async () => {
    const r = await req('POST', `/learning/progress/attempt/${lessonId}`, {
      current_exercise: 3, correct_count: 2, xp_earned: 10,
    });
    return { pass: r.status === 200 && r.data?.ok, detail: 'saved' };
  });

  await test('GET /learning/progress/attempt/:id loads saved', async () => {
    const r = await req('GET', `/learning/progress/attempt/${lessonId}`);
    return {
      pass: r.status === 200 && r.data?.exists === true && r.data?.current_exercise === 3,
      detail: `q=${r.data?.current_exercise}`,
    };
  });

  await test('DELETE /learning/progress/attempt/:id resets', async () => {
    const r = await req('DELETE', `/learning/progress/attempt/${lessonId}`);
    return { pass: r.status === 200 && r.data?.ok, detail: 'reset' };
  });
}

async function testHearts() {
  section('5. HEARTS / GAME SETTINGS');
  await test('GET /settings/game returns config', async () => {
    const r = await req('GET', '/settings/game');
    return {
      pass: r.status === 200 && 'hearts_max' in (r.data || {}),
      detail: `max=${r.data?.hearts_max}, refill=${r.data?.hearts_refill_minutes}m`,
    };
  });

  await test('PUT /settings/game updates (admin)', async () => {
    const r = await req('PUT', '/settings/game', { hearts_refill_minutes: 30 });
    return { pass: r.status === 200, detail: `refill=${r.data?.hearts_refill_minutes}m` };
  });

  await test('POST /learning/progress/hearts/refill with cost=0 rejects', async () => {
    const r = await req('POST', '/learning/progress/hearts/refill', {});
    // expect 400 with 'disabled' message
    return { pass: r.status === 400 && String(r.data?.error || '').includes('disabled'), detail: r.data?.error };
  });
}

async function testNotifications() {
  section('6. NOTIFICATIONS (INBOX)');
  await test('GET /notifications returns list', async () => {
    const r = await req('GET', '/notifications');
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} items` };
  });
  await test('GET /notifications/unread-count works', async () => {
    const r = await req('GET', '/notifications/unread-count');
    return { pass: r.status === 200 && typeof r.data?.count === 'number', detail: `${r.data?.count} unread` };
  });
  await test('POST /notifications/mark-all-read works', async () => {
    const r = await req('POST', '/notifications/mark-all-read');
    return { pass: r.status === 200 && r.data?.ok };
  });
}

async function testBroadcast() {
  section('7. ADMIN BROADCAST');
  await test('POST /admin/notifications/broadcast to self', async () => {
    const r = await req('POST', '/admin/notifications/broadcast', {
      title: 'Test broadcast',
      body: 'Automated test',
      icon: '🧪',
      audience: 'custom',
      customUserIds: [userId],
    });
    return {
      pass: r.status === 200 && r.data?.targetCount >= 1 && r.data?.sent >= 1,
      detail: `sent=${r.data?.sent}/${r.data?.targetCount}`,
    };
  });
  await test('GET /admin/notifications/stats works', async () => {
    const r = await req('GET', '/admin/notifications/stats');
    return { pass: r.status === 200 && typeof r.data?.activeTokens === 'number', detail: `tokens=${r.data?.activeTokens}` };
  });
}

async function testGamification() {
  section('8. GAMIFICATION / WAGER / REPAIR');
  await test('GET /gamification/summary returns stats', async () => {
    const r = await req('GET', '/gamification/summary');
    return { pass: r.status === 200 && 'gems' in (r.data || {}), detail: `gems=${r.data?.gems}, xp=${r.data?.totalXp}` };
  });
  await test('GET /gamification/wager/today returns state', async () => {
    const r = await req('GET', '/gamification/wager/today');
    return { pass: r.status === 200 && 'minBet' in (r.data || {}), detail: `gems=${r.data?.gems}, active=${!!r.data?.wager}` };
  });
  await test('POST /gamification/wager/place — idempotency check', async () => {
    // If already has wager today, expect 400
    const state = await req('GET', '/gamification/wager/today');
    if (state.data?.wager?.status === 'active') {
      const r = await req('POST', '/gamification/wager/place', { bet: 20, goalLessons: 1 });
      return { pass: r.status === 400, detail: 'already placed (expected)' };
    }
    return { skip: true, reason: 'no active wager to test idempotency' };
  });
  await test('POST /gamification/streak/repair validates state', async () => {
    const r = await req('POST', '/gamification/streak/repair', {});
    // Either success or a proper validation error
    const valid = (r.status === 200 && r.data?.success) ||
                  (r.status === 400 && r.data?.error);
    return { pass: valid, detail: r.data?.error || `restored to ${r.data?.restoredStreak}` };
  });
}

async function testChat() {
  section('9. CHAT — READ RECEIPTS / PRESENCE');
  let convId;
  await test('GET /chat/conversations returns list', async () => {
    const r = await req('GET', '/chat/conversations');
    convId = r.data?.[0]?.id;
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} convs` };
  });

  await test('GET /chat/conversations/:id/messages includes readByUserIds', async () => {
    if (!convId) return { skip: true, reason: 'no conversation' };
    const r = await req('GET', `/chat/conversations/${convId}/messages`);
    const first = r.data?.[0];
    const hasField = first && 'readByUserIds' in first;
    return { pass: r.status === 200 && hasField, detail: hasField ? `read=${JSON.stringify(first.readByUserIds)}` : 'no field' };
  });

  await test('POST /chat/conversations/:id/read works', async () => {
    if (!convId) return { skip: true, reason: 'no conversation' };
    const msgs = await req('GET', `/chat/conversations/${convId}/messages`);
    const lastId = msgs.data?.[msgs.data.length - 1]?.id;
    if (!lastId) return { skip: true, reason: 'no messages' };
    const r = await req('POST', `/chat/conversations/${convId}/read`, { messageId: lastId });
    return { pass: r.status === 200 || r.status === 204, detail: 'marked read' };
  });

  await test('GET /chat/unread-count returns total', async () => {
    const r = await req('GET', '/chat/unread-count');
    return { pass: r.status === 200 && typeof r.data?.total === 'number', detail: `total=${r.data?.total}` };
  });
}

async function testSocial() {
  section('10. SOCIAL / FRIENDS');
  await test('GET /social/friends returns list', async () => {
    const r = await req('GET', '/social/friends');
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} friends` };
  });
  await test('GET /social/requests returns in/out', async () => {
    const r = await req('GET', '/social/requests');
    const ok = r.status === 200 && 'incoming' in (r.data || {}) && 'outgoing' in (r.data || {});
    return { pass: ok, detail: `in=${r.data?.incoming?.length || 0}, out=${r.data?.outgoing?.length || 0}` };
  });
  await test('GET /social/feed returns activity', async () => {
    const r = await req('GET', '/social/feed?limit=10');
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} activities` };
  });
  await test('GET /social/stats returns summary', async () => {
    const r = await req('GET', '/social/stats');
    return { pass: r.status === 200, detail: JSON.stringify(r.data).slice(0, 80) };
  });
}

async function testMedia() {
  section('11. MEDIA');
  await test('GET /media lists files', async () => {
    const r = await req('GET', '/media?type=all&search=');
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} files` };
  });
  await test('GET /media/list returns grouped', async () => {
    const r = await req('GET', '/media/list');
    return { pass: r.status === 200 && typeof r.data === 'object' };
  });
}

async function testAdmin2FA() {
  section('12. ADMIN 2FA');
  await test('GET /admin/2fa/status works', async () => {
    const r = await req('GET', '/admin/2fa/status');
    return { pass: r.status === 200 && 'enabled' in (r.data || {}), detail: `enabled=${r.data?.enabled}` };
  });
}

async function testSettings() {
  section('13. USER SETTINGS');
  await test('GET /settings returns user prefs', async () => {
    const r = await req('GET', '/settings');
    return { pass: r.status === 200 && typeof r.data === 'object' };
  });
}

async function testMediaStorage() {
  section('14. STATIC MEDIA (SVG placeholders)');
  const files = ['story-first-day.svg', 'story-meeting-friend.svg', 'story-at-restaurant.svg'];
  for (const f of files) {
    await test(`GET /media/images/${f}`, async () => {
      const r = await fetch(`${BASE.replace('/api', '')}/media/images/${f}`);
      return { pass: r.status === 200, detail: `status=${r.status}` };
    });
  }
}

// ═══════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════
async function main() {
  console.log('');
  console.log('══════════════════════════════════════════════════════════');
  console.log('  DAYBOOK — FULL FEATURE TEST');
  console.log('  API:', BASE);
  console.log('══════════════════════════════════════════════════════════');

  await testHealth();
  if (!token) {
    console.log('\n❌ Login failed. Stopping.');
    process.exit(1);
  }

  await testI18n();
  await testLearning();
  await testProgress();
  await testHearts();
  await testNotifications();
  await testBroadcast();
  await testGamification();
  await testChat();
  await testSocial();
  await testMedia();
  await testAdmin2FA();
  await testSettings();
  await testMediaStorage();

  console.log('\n══════════════════════════════════════════════════════════');
  console.log(`  RESULTS: ${passed} passed · ${failed} failed · ${skipped} skipped`);
  console.log('══════════════════════════════════════════════════════════\n');

  if (failed > 0) {
    console.log('Failed tests:');
    results.filter(r => r.pass === false).forEach(r => {
      console.log(`  ❌ ${r.name}${r.detail ? ' — ' + r.detail : ''}`);
    });
    console.log('');
    process.exit(1);
  }
  process.exit(0);
}

main().catch(e => {
  console.error('FATAL:', e);
  process.exit(2);
});
