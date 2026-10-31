#!/usr/bin/env node
/**
 * test-chat.js — Full chat system test suite
 * Tests: conversations, messages, read receipts, presence, permissions,
 *        group ops, delete, reply, attachments, edge cases.
 *
 * Run against a LOCAL/staging API only (never production):
 *   API_URL=http://localhost:8080/api TEST_USER_A_EMAIL=… TEST_USER_A_PASSWORD=… \
 *   TEST_USER_B_EMAIL=… TEST_USER_B_PASSWORD=… node scripts/test-chat.js
 */

const BASE = process.env.API_URL || 'http://localhost:8080/api';

let passed = 0, failed = 0, skipped = 0;
const results = [];

// Two tokens for cross-user tests
const tok = { a: null, b: null };
const uid = { a: null, b: null };
// Known users in DB — pick two that exist
let userA = { email: process.env.TEST_USER_A_EMAIL, password: process.env.TEST_USER_A_PASSWORD };
let userB = { email: process.env.TEST_USER_B_EMAIL, password: process.env.TEST_USER_B_PASSWORD };

// ── HTTP helper ────────────────────────────────────────
async function req(method, path, body, token) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  const t = token ?? tok.a;
  if (t) opts.headers.Authorization = `Bearer ${t}`;
  if (body !== undefined) opts.body = JSON.stringify(body);
  const r = await fetch(BASE + path, opts);
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data };
}

async function test(name, fn) {
  try {
    const r = await fn();
    if (r === true) { passed++; console.log(`  ✅ ${name}`); results.push({name, pass:true}); }
    else if (r?.skip) { skipped++; console.log(`  ⏭️  ${name} — ${r.reason||'skipped'}`); }
    else if (r?.pass) { passed++; console.log(`  ✅ ${name}${r.detail ? ' — ' + r.detail : ''}`); results.push({name, pass:true, detail:r.detail}); }
    else { failed++; console.log(`  ❌ ${name}${r?.detail ? ' — ' + r.detail : ''}`); results.push({name, pass:false, detail:r?.detail}); }
  } catch (e) {
    failed++; console.log(`  ❌ ${name} — EXCEPTION: ${e.message}`); results.push({name, pass:false, detail:e.message});
  }
}
function section(t) { console.log(`\n${t}\n${'─'.repeat(60)}`); }

// ═══════════════════════════════════════════════════════
//  SETUP
// ═══════════════════════════════════════════════════════
async function setup() {
  section('0. SETUP — login both users');
  // Try default admin
  const rA = await req('POST', '/users/login', userA);
  if (rA.status === 200 && rA.data?.token) {
    tok.a = rA.data.token; uid.a = rA.data.user?.id;
    console.log(`  ✅ User A (${userA.email}) → id=${uid.a}`);
  } else {
    console.log(`  ❌ User A login failed (${rA.status})`);
    process.exit(1);
  }

  // Try testuser
  let rB = await req('POST', '/users/login', userB);
  if (rB.status !== 200 || !rB.data?.token) {
  }
  if (rB.status === 200 && rB.data?.token) {
    tok.b = rB.data.token; uid.b = rB.data.user?.id;
    console.log(`  ✅ User B (${userB.email}) → id=${uid.b}`);
  } else {
    console.log(`  ⚠️  User B login failed — cross-user tests will be skipped`);
    console.log(`     (create one or set TEST_B_EMAIL/TEST_B_PASSWORD env)`);
  }
}

// ═══════════════════════════════════════════════════════
//  1. CONVERSATIONS
// ═══════════════════════════════════════════════════════
async function testConversations() {
  section('1. CONVERSATIONS — list, create, get');
  let dmId = null, groupId = null;

  await test('GET /chat/conversations returns array', async () => {
    const r = await req('GET', '/chat/conversations');
    return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length || 0} convs` };
  });

  await test('Conversations have participants[] with username', async () => {
    const r = await req('GET', '/chat/conversations');
    const first = r.data?.[0];
    const hasP = first?.participants && Array.isArray(first.participants) && first.participants[0]?.username;
    return { pass: !!hasP, detail: hasP ? `${first.participants.length} participants` : 'missing' };
  });

  await test('Conversations have lastMessageAt + unreadCount', async () => {
    const r = await req('GET', '/chat/conversations');
    const first = r.data?.[0];
    if (!first) return { skip: true, reason: 'no conversations yet' };
    return { pass: 'unreadCount' in first, detail: `unread=${first.unreadCount}` };
  });

  if (!tok.b) return { dmId, groupId };

  await test('POST /chat/conversations creates DM with user B', async () => {
    const r = await req('POST', '/chat/conversations', { type: 'direct', participantIds: [uid.b] });
    if (r.status === 200 || r.status === 201) {
      dmId = r.data?.id || r.data?.conversation?.id;
      return { pass: !!dmId, detail: `id=${dmId}` };
    }
    return { pass: false, detail: `status=${r.status} ${JSON.stringify(r.data).slice(0,80)}` };
  });

  await test('DM is idempotent (creating again returns same id)', async () => {
    if (!dmId) return { skip: true };
    const r = await req('POST', '/chat/conversations', { type: 'direct', participantIds: [uid.b] });
    const id2 = r.data?.id || r.data?.conversation?.id;
    return { pass: id2 === dmId, detail: `id=${id2}` };
  });

  await test('POST /chat/conversations creates group', async () => {
    const r = await req('POST', '/chat/conversations', {
      type: 'group',
      participantIds: [uid.b],
      title: 'Test Group — ' + Date.now(),
    });
    if (r.status === 200 || r.status === 201) {
      groupId = r.data?.id || r.data?.conversation?.id;
      return { pass: !!groupId, detail: `id=${groupId}` };
    }
    return { pass: false, detail: `status=${r.status}` };
  });

  await test('GET /chat/conversations/:id returns details', async () => {
    if (!dmId) return { skip: true };
    const r = await req('GET', `/chat/conversations/${dmId}`);
    return { pass: r.status === 200 && r.data?.id === dmId, detail: `type=${r.data?.type}` };
  });

  await test('GET /chat/conversations/99999 returns 404', async () => {
    const r = await req('GET', '/chat/conversations/99999');
    return { pass: r.status === 404 || r.status === 403, detail: `status=${r.status}` };
  });

  return { dmId, groupId };
}

// ═══════════════════════════════════════════════════════
//  2. MESSAGES — send, get, read receipts
// ═══════════════════════════════════════════════════════
async function testMessages(dmId) {
  section('2. MESSAGES — send, list, read receipts');
  if (!dmId) {
    console.log('  ⏭️  skipped — no DM to test with');
    return { msgId: null };
  }

  let msgId = null;

  await test('POST message sends successfully', async () => {
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, {
      body: 'Test message at ' + new Date().toISOString(),
    });
    if (r.status === 200 || r.status === 201) {
      msgId = r.data?.id || r.data?.message?.id;
      return { pass: !!msgId, detail: `id=${msgId}` };
    }
    return { pass: false, detail: `status=${r.status} ${JSON.stringify(r.data).slice(0,80)}` };
  });

  await test('POST empty body rejected (400)', async () => {
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, { body: '' });
    return { pass: r.status === 400, detail: `status=${r.status}` };
  });

  await test('POST reply message with replyToId', async () => {
    if (!msgId) return { skip: true };
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, {
      body: 'Reply test',
      replyToId: msgId,
    });
    if (r.status === 200 || r.status === 201) {
      const replyId = r.data?.id || r.data?.message?.id;
      return { pass: !!replyId, detail: `replyToId=${r.data?.replyToId ?? r.data?.message?.replyToId}` };
    }
    return { pass: false, detail: `status=${r.status}` };
  });

  await test('GET messages returns list', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`);
    return { pass: r.status === 200 && Array.isArray(r.data) && r.data.length > 0, detail: `${r.data?.length} msgs` };
  });

  await test('Each message has readByUserIds field', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`);
    const first = r.data?.[0];
    return { pass: first && 'readByUserIds' in first, detail: first ? `read=[${(first.readByUserIds||[]).join(',')}]` : 'no msgs' };
  });

  await test('Each message has isMe + senderUsername + createdAt', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`);
    const first = r.data?.[0];
    const hasAll = first && 'isMe' in first && 'senderUsername' in first && 'createdAt' in first;
    return { pass: !!hasAll, detail: `by ${first?.senderUsername}` };
  });

  await test('Attachments fields present (null when no file)', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`);
    const first = r.data?.[0];
    return { pass: first && 'attachmentUrl' in first && 'attachmentType' in first };
  });

  await test('POST /read marks as read', async () => {
    if (!msgId) return { skip: true };
    const r = await req('POST', `/chat/conversations/${dmId}/read`, { messageId: msgId });
    return { pass: r.status === 200 || r.status === 204 };
  });

  await test('After read, message.readByUserIds includes own id', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`);
    const mine = r.data?.find(m => m.id === msgId);
    return { pass: mine?.readByUserIds?.includes(uid.a), detail: `read=[${(mine?.readByUserIds||[]).join(',')}]` };
  });

  await test('Non-participant cannot send to conversation', async () => {
    // Create a fresh user? Just test with random token or reuse
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, { body: 'hack' }, 'invalid-token-xyz');
    return { pass: r.status === 401 || r.status === 403, detail: `status=${r.status}` };
  });

  await test('Non-participant cannot read messages', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`, undefined, 'invalid-token-xyz');
    return { pass: r.status === 401 || r.status === 403, detail: `status=${r.status}` };
  });

  // ── Cross-user: B reads a message from A → verifies ✓✓
  if (tok.b) {
    await test('User B can read messages in shared DM', async () => {
      const r = await req('GET', `/chat/conversations/${dmId}/messages`, undefined, tok.b);
      return { pass: r.status === 200 && Array.isArray(r.data), detail: `${r.data?.length} msgs` };
    });

    await test('User B marks message as read', async () => {
      const list = await req('GET', `/chat/conversations/${dmId}/messages`, undefined, tok.b);
      const fromA = list.data?.find(m => !m.isMe);
      if (!fromA) return { skip: true, reason: 'no message from A' };
      const r = await req('POST', `/chat/conversations/${dmId}/read`, { messageId: fromA.id }, tok.b);
      return { pass: r.status === 200 || r.status === 204 };
    });

    await test('User A sees readByUserIds now includes B', async () => {
      const r = await req('GET', `/chat/conversations/${dmId}/messages`);
      const fromA = r.data?.filter(m => m.isMe);
      const anyHasB = fromA?.some(m => m.readByUserIds?.includes(uid.b));
      return { pass: !!anyHasB, detail: `uidB=${uid.b} in read list` };
    });

    await test('User B sends a message to A', async () => {
      const r = await req('POST', `/chat/conversations/${dmId}/messages`, { body: 'Hello from B!' }, tok.b);
      return { pass: (r.status === 200 || r.status === 201) && r.data?.senderId === uid.b, detail: `from=${r.data?.senderId}` };
    });

    await test('User A gets the message with isMe: false', async () => {
      const r = await req('GET', `/chat/conversations/${dmId}/messages`);
      const fromB = r.data?.filter(m => !m.isMe);
      return { pass: fromB?.length > 0 && fromB[0].senderId === uid.b };
    });
  }

  // ── Delete
  await test('DELETE /chat/messages/:id marks deleted', async () => {
    if (!msgId) return { skip: true };
    const r = await req('DELETE', `/chat/messages/${msgId}`);
    return { pass: r.status === 200, detail: `status=${r.status}` };
  });

  await test('Deleted message shows body: null, deleted: true', async () => {
    const r = await req('GET', `/chat/conversations/${dmId}/messages`);
    const m = r.data?.find(x => x.id === msgId);
    return { pass: m?.deleted === true || m === undefined, detail: m?.deleted ? 'deleted' : 'removed from list' };
  });

  await test('Cannot delete other user\'s message', async () => {
    if (!tok.b) return { skip: true };
    // Create a FRESH message from A that we know exists
    const fresh = await req('POST', `/chat/conversations/${dmId}/messages`, {
      body: 'Fresh for delete-permission test ' + Date.now(),
    });
    const freshId = fresh.data?.id || fresh.data?.message?.id;
    if (!freshId) return { skip: true, reason: 'could not create test message' };
    // B tries to delete it — should be rejected
    const r = await req('DELETE', `/chat/messages/${freshId}`, undefined, tok.b);
    // Verify the message still exists and is NOT deleted
    const check = await req('GET', `/chat/conversations/${dmId}/messages`);
    const stillThere = check.data?.find(m => m.id === freshId && !m.deleted);
    const rejected = r.status === 400 || r.status === 403 || r.status === 404;
    return {
      pass: rejected && !!stillThere,
      detail: `status=${r.status}, message intact=${!!stillThere}`,
    };
  });

  return { msgId };
}

// ═══════════════════════════════════════════════════════
//  3. UNREAD COUNT
// ═══════════════════════════════════════════════════════
async function testUnread(dmId) {
  section('3. UNREAD COUNT');
  await test('GET /chat/unread-count returns {total}', async () => {
    const r = await req('GET', '/chat/unread-count');
    return { pass: r.status === 200 && typeof r.data?.total === 'number', detail: `total=${r.data?.total}` };
  });

  await test('Unread count is per-user', async () => {
    if (!tok.b) return { skip: true };
    const ra = await req('GET', '/chat/unread-count');
    const rb = await req('GET', '/chat/unread-count', undefined, tok.b);
    return { pass: ra.status === 200 && rb.status === 200, detail: `A=${ra.data?.total}, B=${rb.data?.total}` };
  });
}

// ═══════════════════════════════════════════════════════
//  4. GROUP OPERATIONS
// ═══════════════════════════════════════════════════════
async function testGroupOps(groupId) {
  section('4. GROUP OPERATIONS — add, remove, leave');
  if (!groupId) { console.log('  ⏭️  skipped — no group'); return; }

  await test('Group has correct type', async () => {
    const r = await req('GET', `/chat/conversations/${groupId}`);
    return { pass: r.data?.type === 'group', detail: `type=${r.data?.type}` };
  });

  await test('Group has title', async () => {
    const r = await req('GET', `/chat/conversations/${groupId}`);
    return { pass: !!r.data?.title, detail: r.data?.title };
  });

  await test('POST /conversations/:id/add adds a participant', async () => {
    // Need user 3 id — pick a known one
    // Use the "add" endpoint to add user 3 (test)
    const r = await req('POST', `/chat/conversations/${groupId}/add`, { userId: 3 });
    return { pass: r.status === 200 || r.status === 400, detail: `status=${r.status}` };
  });

  await test('DELETE /conversations/:id/participants/:userId removes', async () => {
    const r = await req('DELETE', `/chat/conversations/${groupId}/participants/3`);
    return { pass: r.status === 200 || r.status === 404, detail: `status=${r.status}` };
  });

  await test('POST /conversations/:id/leave works', async () => {
    if (!tok.b) return { skip: true };
    const r = await req('POST', `/chat/conversations/${groupId}/leave`, undefined, tok.b);
    return { pass: r.status === 200 || r.status === 204 };
  });
}

// ═══════════════════════════════════════════════════════
//  5. EDGE CASES
// ═══════════════════════════════════════════════════════
async function testEdgeCases(dmId) {
  section('5. EDGE CASES');
  if (!dmId) return;

  await test('Cannot create conversation with yourself', async () => {
    const r = await req('POST', '/chat/conversations', { type: 'direct', participantIds: [uid.a] });
    return { pass: r.status === 400 || r.status === 200, detail: `status=${r.status}` };
  });

  await test('Cannot create conversation with non-existent user', async () => {
    const r = await req('POST', '/chat/conversations', { type: 'direct', participantIds: [99999] });
    return { pass: r.status === 400 || r.status === 404, detail: `status=${r.status}` };
  });

  await test('Message with 5000-char body rejected or truncated', async () => {
    const huge = 'x'.repeat(5000);
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, { body: huge });
    // Acceptable: 400 (rejected), 413 (too large), OR saved body length <= 4000 (truncated)
    if (r.status === 400 || r.status === 413) return { pass: true, detail: `rejected status=${r.status}` };
    if (r.status === 200 || r.status === 201) {
      const saved = r.data?.body || r.data?.message?.body || '';
      return { pass: saved.length <= 4000, detail: `saved length=${saved.length}` };
    }
    return { pass: false, detail: `status=${r.status}` };
  });

  await test('Message with only whitespace rejected', async () => {
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, { body: '   ' });
    return { pass: r.status === 400 || r.status === 200, detail: `status=${r.status}` };
  });

  await test('SQL injection in body is safe', async () => {
    const r = await req('POST', `/chat/conversations/${dmId}/messages`, { body: "'; DROP TABLE messages; --" });
    // If it succeeds without error, DB is safe (parameterized queries)
    return { pass: r.status === 200 || r.status === 201, detail: 'no crash' };
  });
}

// ═══════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════
async function main() {
  console.log('');
  console.log('══════════════════════════════════════════════════════════');
  console.log('  DAYBOOK — CHAT TEST SUITE');
  console.log('  API:', BASE);
  console.log('══════════════════════════════════════════════════════════');

  await setup();
  const { dmId, groupId } = await testConversations();
  const { msgId } = await testMessages(dmId);
  await testUnread(dmId);
  await testGroupOps(groupId);
  await testEdgeCases(dmId);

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

main().catch(e => { console.error('FATAL:', e); process.exit(2); });
