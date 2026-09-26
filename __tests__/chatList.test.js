// listMyConversations runs a fixed number of queries, however many
// conversations the user has (was 1 + 2 per conversation).
jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const Chat = require('../services/chatService');

test('4 queries for 30 conversations, participants grouped correctly', async () => {
  const rows = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1, type: 'direct', title: null, last_msg_id: 100 + i,
    last_message_sender_id: i % 2 ? 7 : 8, unread_count: 0,
  }));
  db.query.mockImplementation(async (sql) => {
    if (/user_blocks/.test(sql)) return [[]];
    if (/FROM conversations c/.test(sql)) return [rows];
    if (/FROM conversation_participants p\s+JOIN users/.test(sql)) {
      return [rows.flatMap((r) => [
        { conversation_id: r.id, id: 7, username: 'me' },
        { conversation_id: r.id, id: 1000 + r.id, username: 'u' + r.id },
      ])];
    }
    if (/FROM message_reads/.test(sql)) return [[{ message_id: 101, readers: 1 }]];
    throw new Error('unexpected query: ' + sql);
  });
  const out = await Chat.listMyConversations(7);
  expect(db.query).toHaveBeenCalledTimes(4);
  expect(out).toHaveLength(30);
  expect(out[4].title).toBe('u5');
  expect(out[1].lastMessageRead).toBe(true);  // message 101, read by the other person
  expect(out[3].lastMessageRead).toBe(false); // message 103, unread
});
