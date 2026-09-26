#!/usr/bin/env node
/**
 * test-chat-features.js — End-to-end verification of chat features
 *
 * Tests: presence (online/offline/last_seen), read receipts,
 *        reactions (add/replace/toggle), real-time sockets.
 *
 * Run against a LOCAL/staging API only (never production):
 *   API_URL=http://localhost:8080 DB_USER=… DB_PASSWORD=… DB_NAME=… \
 *   TEST_USER_A_EMAIL=… TEST_USER_A_PASSWORD=… TEST_USER_B_EMAIL=… TEST_USER_B_PASSWORD=… \
 *   node scripts/test-chat-features.js
 */

const { io } = require('socket.io-client');
require('dotenv').config();
const mysql = require('mysql2/promise');

const BASE = process.env.API_URL || 'http://localhost:8080';
const API = BASE + '/api';

// ── DB (for verifying last_seen) ──
let db = null;
async function connectDb() {
  db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
}

// ── HTTP ──
async function req(method, path, body, token) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (token) opts.headers.Authorization = `Bearer ${token}`;

  const m = (method || 'GET').toUpperCase();
  if (body !== undefined && m !== 'GET' && m !== 'HEAD') {
    opts.body = JSON.stringify(body);
  }

  const r = await fetch(API + path, opts);
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data };
}

// ── Test framework ──
let passed = 0, failed = 0, skipped = 0;
const failures = [];

async function test(name, fn) {
  try {
    const r = await fn();
    if (r === true) { passed++; console.log(`  ✅ ${name}`); }
    else if (r?.skip) { skipped++; console.log(`  ⏭️  ${name} — ${r.reason || 'skipped'}`); }
    else if (r?.pass) { passed++; console.log(`  ✅ ${name}${r.detail ? ' — ' + r.detail : ''}`); }
    else { failed++; failures.push({ name, detail: r?.detail }); console.log(`  ❌ ${name}${r?.detail ? ' — ' + r.detail : ''}`); }
  } catch (e) {
    failed++; failures.push({ name, detail: e.message });
    console.log(`  ❌ ${name} — EXCEPTION: ${e.message}`);
  }
}
function section(t) {
  console.log(`\n${t}`);
  console.log('─'.repeat(64));
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Socket helper ──
function connectSocket(token, label) {
  return new Promise((resolve, reject) => {
    const socket = io(BASE, {
      path: '/api/chat/socket',
      auth: { token },
      transports: ['polling'],           // WebSocket blocked by LiteSpeed
      upgrade: false,
      reconnection: false,
      timeout: 8000,
    });
    const timeout = setTimeout(() => reject(new Error(`${label}: connect timeout`)), 6000);
    socket.on('connect', () => { clearTimeout(timeout); resolve(socket); });
    socket.on('connect_error', (e) => { clearTimeout(timeout); reject(new Error(`${label}: ${e.message}`)); });
  });
}

/** Wait for a specific event, or reject on timeout */
function waitFor(socket, event, predicate = null, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    if (!socket) return reject(new Error('socket is null'));
    const t = setTimeout(() => { socket.off(event, handler); reject(new Error(`timeout for ${event}`)); }, timeoutMs);
    function handler(data) {
      if (predicate && !predicate(data)) return;
      clearTimeout(t);
      socket.off(event, handler);
      resolve(data);
    }
    socket.on(event, handler);
  });
}

// ── Test state ──
const users = {
  a: { email: process.env.TEST_USER_A_EMAIL, password: process.env.TEST_USER_A_PASSWORD, token: null, id: null, socket: null },
  b: { email: process.env.TEST_USER_B_EMAIL, password: process.env.TEST_USER_B_PASSWORD, token: null, id: null, socket: null },
};
let convId = null;

// ═══════════════════════════════════════════════════════
//  1. SETUP
// ═══════════════════════════════════════════════════════
async function setup() {
  section('0. SETUP');

  await test('Login user A (admin)', async () => {
    const r = await req('POST', '/users/login', { email: users.a.email, password: users.a.password });
    if (r.status !== 200 || !r.data?.token) return { pass: false, detail: `status=${r.status}` };
    users.a.token = r.data.token;
    users.a.id = r.data.user?.id;
    return { pass: true, detail: `id=${users.a.id}` };
  });

  await test('Login user B (test)', async () => {
    const r = await req('POST', '/users/login', { email: users.b.email, password: users.b.password });
    if (r.status !== 200 || !r.data?.token) return { pass: false, detail: `status=${r.status}` };
    users.b.token = r.data.token;
    users.b.id = r.data.user?.id;
    return { pass: true, detail: `id=${users.b.id}` };
  });

  await test('Create or find DM between A and B', async () => {
    const r = await req('POST', '/chat/conversations', { type: 'direct', participantIds: [users.b.id] }, users.a.token);
    if (r.status !== 200 && r.status !== 201) return { pass: false, detail: `status=${r.status}` };
    convId = r.data?.id || r.data?.conversation?.id;
    return { pass: !!convId, detail: `convId=${convId}` };
  });
}

// ═══════════════════════════════════════════════════════
//  2. PRESENCE (online / offline / last_seen)
// ═══════════════════════════════════════════════════════
async function testPresence() {
  section('1. PRESENCE — online / offline / last_seen');

  // Ensure both sockets are disconnected initially
  for (const k of ['a', 'b']) {
    if (users[k].socket) { users[k].socket.disconnect(); users[k].socket = null; }
  }
  await sleep(500);

  await test('Connect socket for user A', async () => {
    users.a.socket = await connectSocket(users.a.token, 'A');
    return { pass: users.a.socket.connected === true, detail: `id=${users.a.socket.id?.slice(0, 8)}` };
  });

  // A is now connected. When B connects, A should get a presence event.
  if (!users.a.socket) {
    console.log('  ⏭️  Skipping remaining presence tests (A socket null)');
    return;
  }
  let presencePromise = null;
  await test('Setup presence listener on A', async () => {
    presencePromise = waitFor(users.a.socket, 'chat:presence', (d) => d.userId === users.b.id, 6000);
    return true;
  });

  await test('Connect socket for user B', async () => {
    users.b.socket = await connectSocket(users.b.token, 'B');
    return { pass: users.b.socket.connected === true };
  });

  await test('A receives presence "B is online"', async () => {
    try {
      const data = await presencePromise;
      return { pass: data.online === true, detail: `userId=${data.userId}, online=${data.online}` };
    } catch (e) {
      return { pass: false, detail: e.message };
    }
  });

  // Now disconnect B, A should get presence "B is offline"
  await test('Setup offline listener on A', async () => {
    presencePromise = waitFor(users.a.socket, 'chat:presence', (d) => d.userId === users.b.id, 6000);
    return true;
  });

  await test('Disconnect socket for user B', async () => {
    users.b.socket.disconnect();
    users.b.socket = null;
    await sleep(300);
    return true;
  });

  await test('A receives presence "B is offline"', async () => {
    try {
      const data = await presencePromise;
      return { pass: data.online === false, detail: `online=${data.online}` };
    } catch (e) {
      return { pass: false, detail: e.message };
    }
  });

  await test('users.last_seen for B updated after disconnect', async () => {
    await sleep(500);
    const [rows] = await db.query('SELECT last_seen FROM users WHERE id = ?', [users.b.id]);
    const ls = rows[0]?.last_seen;
    if (!ls) return { pass: false, detail: 'last_seen is NULL' };
    const ageMs = Date.now() - new Date(ls).getTime();
    return { pass: ageMs < 10000, detail: `last_seen ${Math.round(ageMs / 1000)}s ago` };
  });
}

// ═══════════════════════════════════════════════════════
//  3. READ RECEIPTS
// ═══════════════════════════════════════════════════════
async function testReadReceipts() {
  section('2. READ RECEIPTS — sent / read');

  if (!convId) { console.log('  ⏭️  no conversation'); return; }
  let msgId = null;

  await test('A sends a message', async () => {
    const r = await req('POST', `/chat/conversations/${convId}/messages`, { body: 'Read-receipt test ' + Date.now() }, users.a.token);
    if (r.status !== 200 && r.status !== 201) return { pass: false, detail: `status=${r.status}` };
    msgId = r.data?.id || r.data?.message?.id;
    return { pass: !!msgId, detail: `id=${msgId}` };
  });

  await test('New message readByUserIds includes sender', async () => {
    const r = await req('GET', `/chat/conversations/${convId}/messages?limit=200`, undefined, users.a.token);
    const arr = Array.isArray(r.data) ? r.data : (r.data.messages || []);
    console.log('    DEBUG msgId=', msgId, 'arrLen=', arr.length, 'ids=', arr.map(m=>m.id).slice(0,5));
    const msg = arr.find(m => m.id === msgId);
    if (!msg) throw new Error('message not found: msgId=' + msgId + ' available=' + JSON.stringify(arr.map(m=>m.id)));
    if (!Array.isArray(msg.readByUserIds)) throw new Error('readByUserIds not array');
    // sender is auto-marked as read; at minimum contains sender
    if (!msg.readByUserIds.includes(users.a.id)) {
      throw new Error(`readBy=${JSON.stringify(msg.readByUserIds)} missing sender ${users.a.id}`);
    }
  });

  await test('B marks the message as read (REST)', async () => {
    const r = await req('POST', `/chat/conversations/${convId}/read`, { messageId: msgId }, users.b.token);
    return { pass: r.status === 200 || r.status === 204, detail: `status=${r.status}` };
  });

  await test('A sees readByUserIds now includes B', async () => {
    const r = await req('GET', `/chat/conversations/${convId}/messages?limit=5`, null, users.a.token);
    const m = r.data?.find(x => x.id === msgId);
    if (!m) return { pass: false, detail: 'message gone' };
    return { pass: m.readByUserIds?.includes(users.b.id), detail: `readBy=[${m.readByUserIds.join(',')}]` };
  });

  await test('DB confirms a message_reads row for B', async () => {
    const [rows] = await db.query(
      'SELECT * FROM message_reads WHERE message_id = ? AND user_id = ?',
      [msgId, users.b.id]
    );
    return { pass: rows.length === 1 };
  });
}

// ═══════════════════════════════════════════════════════
//  4. REACTIONS — add / replace / toggle / multi-user
// ═══════════════════════════════════════════════════════
async function testReactions() {
  section('3. REACTIONS — add / replace / toggle');

  if (!convId) { console.log('  ⏭️  no conversation'); return; }
  let msgId = null;

  await test('A sends a message for reaction tests', async () => {
    const r = await req('POST', `/chat/conversations/${convId}/messages`, { body: 'Reaction test ' + Date.now() }, users.a.token);
    msgId = r.data?.id || r.data?.message?.id;
    return { pass: !!msgId, detail: `id=${msgId}` };
  });

  // Clean slate for this message
  await db.query('DELETE FROM message_reactions WHERE message_id = ?', [msgId]);

  await test('A adds ❤️ → DB has 1 row', async () => {
    const r = await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '❤️' }, users.a.token);
    if (r.status !== 200) return { pass: false, detail: `status=${r.status}` };
    const [rows] = await db.query('SELECT * FROM message_reactions WHERE message_id = ?', [msgId]);
    return { pass: rows.length === 1 && rows[0].emoji === '❤️', detail: `rows=${rows.length}` };
  });

  await test('A adds 👍 (replace) → DB has 1 row with 👍, ❤️ gone', async () => {
    const r = await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '👍' }, users.a.token);
    const [rows] = await db.query('SELECT * FROM message_reactions WHERE message_id = ?', [msgId]);
    const hasOnlyThumb = rows.length === 1 && rows[0].emoji === '👍';
    return { pass: hasOnlyThumb, detail: `rows=${rows.length}, emojis=${rows.map(x => x.emoji).join(',')}` };
  });

  await test('A adds 👍 again (toggle off) → DB has 0 rows', async () => {
    const r = await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '👍' }, users.a.token);
    const [rows] = await db.query('SELECT * FROM message_reactions WHERE message_id = ?', [msgId]);
    return { pass: rows.length === 0, detail: `rows=${rows.length}` };
  });

  await test('A adds ❤️, B adds ❤️ → 2 rows on ❤️', async () => {
    await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '❤️' }, users.a.token);
    await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '❤️' }, users.b.token);
    const [rows] = await db.query(
      'SELECT * FROM message_reactions WHERE message_id = ? AND emoji = ?',
      [msgId, '❤️']
    );
    return { pass: rows.length === 2, detail: `❤️ count=${rows.length}` };
  });

  await test('A adds ❤️, B adds 👍 → 1 row each emoji', async () => {
    // Reset
    await db.query('DELETE FROM message_reactions WHERE message_id = ?', [msgId]);
    await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '❤️' }, users.a.token);
    await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '👍' }, users.b.token);
    const [rows] = await db.query('SELECT * FROM message_reactions WHERE message_id = ?', [msgId]);
    const hearts = rows.filter(r => r.emoji === '❤️').length;
    const thumbs = rows.filter(r => r.emoji === '👍').length;
    return { pass: hearts === 1 && thumbs === 1, detail: `❤️=${hearts}, 👍=${thumbs}` };
  });

  await test('API returns reactions map in message payload', async () => {
    const r = await req('GET', `/chat/conversations/${convId}/messages?limit=20`, null, users.a.token);
    const m = r.data?.find(x => x.id === msgId);
    if (!m) return { pass: false, detail: 'message not in list' };
    const hasReactions = m.reactions && typeof m.reactions === 'object';
    const heartUsers = m.reactions?.['❤️']?.length || 0;
    const thumbUsers = m.reactions?.['👍']?.length || 0;
    return { pass: hasReactions && heartUsers === 1 && thumbUsers === 1, detail: `❤️=${heartUsers}, 👍=${thumbUsers}` };
  });

  await test('B removes their reaction → ❤️ stays, 👍 gone', async () => {
    await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '👍' }, users.b.token); // toggle off
    const [rows] = await db.query('SELECT * FROM message_reactions WHERE message_id = ?', [msgId]);
    const hearts = rows.filter(r => r.emoji === '❤️').length;
    const thumbs = rows.filter(r => r.emoji === '👍').length;
    return { pass: hearts === 1 && thumbs === 0, detail: `❤️=${hearts}, 👍=${thumbs}` };
  });

  // Cleanup
  await db.query('DELETE FROM message_reactions WHERE message_id = ?', [msgId]);
}

// ═══════════════════════════════════════════════════════
//  5. REAL-TIME — reaction broadcast over socket
// ═══════════════════════════════════════════════════════
async function testRealtime() {
  section('4. REAL-TIME — reaction broadcast via socket');

  if (!convId) { console.log('  ⏭️  no conversation'); return; }

  // Both A and B need live sockets
  await test('Ensure A and B sockets connected', async () => {
    // (will use polling transport)
    if (!users.a.socket?.connected) users.a.socket = await connectSocket(users.a.token, 'A');
    if (!users.b.socket?.connected) users.b.socket = await connectSocket(users.b.token, 'B');
    await sleep(300);
    return { pass: users.a.socket.connected && users.b.socket.connected };
  });

  if (!users.a.socket || !users.b.socket) {
    console.log('  ⏭️  Skipping realtime tests (sockets not connected)');
    return;
  }
  // JOIN WAIT — ensure both sockets have joined the conversation room
  await new Promise((resolve) => {
    let done = 0;
    const finish = () => { if (++done >= 2) resolve(); };
    users.a.socket.emit('chat:join', { conversationId: convId }, (ack) => {
      console.log('    A join ack:', JSON.stringify(ack));
      finish();
    });
    users.b.socket.emit('chat:join', { conversationId: convId }, (ack) => {
      console.log('    B join ack:', JSON.stringify(ack));
      finish();
    });
    setTimeout(resolve, 2000);
  });

  let msgId = null;
  await test('A sends realtime test message', async () => {
    const r = await req('POST', `/chat/conversations/${convId}/messages`, { body: 'rt ' + Date.now() }, users.a.token);
    msgId = r.data?.id || r.data?.message?.id;
    return { pass: !!msgId, detail: `id=${msgId}` };
  });

  // B should receive a reaction event when A reacts
  let rxPromise = null;
  await test('B subscribes to chat:reaction events', async () => {
    rxPromise = waitFor(users.b.socket, 'chat:reaction', (d) => d.messageId === msgId, 6000);
    return true;
  });

  await test('A adds ❤️ → B receives chat:reaction event', async () => {
    await req('POST', `/chat/messages/${msgId}/reactions`, { emoji: '❤️' }, users.a.token);
    try {
      const data = await rxPromise;
      return { pass: !!data.reactions?.['❤️'], detail: `received reactions=${JSON.stringify(data.reactions)}` };
    } catch (e) {
      return { pass: false, detail: e.message };
    }
  });

  // Cleanup
  await db.query('DELETE FROM message_reactions WHERE message_id = ?', [msgId]);
}

// ═══════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════
async function main() {
  console.log('');
  console.log('════════════════════════════════════════════════════════════');
  console.log('  DAYBOOK — CHAT FEATURES DEEP TEST');
  console.log('  API:', BASE);
  console.log('════════════════════════════════════════════════════════════');

  await connectDb();

  try {
    await setup();
    if (!users.a.token || !users.b.token || !convId) {
      console.log('\n❌ Setup incomplete — cannot continue.\n');
      process.exit(1);
    }

    await testPresence();
    await testReadReceipts();
    await testReactions();
    await testRealtime();
  } catch (e) {
    console.error('\nFATAL:', e);
  }

  // Disconnect sockets
  if (users.a.socket) users.a.socket.disconnect();
  if (users.b.socket) users.b.socket.disconnect();

  console.log('\n════════════════════════════════════════════════════════════');
  console.log(`  RESULTS: ${passed} passed · ${failed} failed · ${skipped} skipped`);
  console.log('════════════════════════════════════════════════════════════');

  if (failed > 0) {
    console.log('\nFailures:');
    failures.forEach(f => console.log(`  ❌ ${f.name}${f.detail ? ' — ' + f.detail : ''}`));
    console.log('');
  }

  await db.end();
  process.exit(failed > 0 ? 1 : 0);
}

main();
