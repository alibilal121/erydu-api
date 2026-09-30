// Admin chat view: members on the conversation list (1 extra query, not N) and one full thread.
jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const Chat = require('../services/chatService');

beforeEach(() => db.query.mockReset());

test('list adds members to every conversation with one extra query', async () => {
  const convs = [{ id: 1, type: 'direct' }, { id: 2, type: 'group', title: 'G' }];
  db.query.mockImplementation(async (sql) => {
    if (/FROM conversations c/.test(sql)) return [convs];
    if (/FROM conversation_participants cp/.test(sql)) {
      return [[{ conversation_id: 1, id: 7, username: 'ali' }, { conversation_id: 1, id: 8, username: 'bilal' }, { conversation_id: 2, id: 7, username: 'ali' }]];
    }
    throw new Error('unexpected query: ' + sql);
  });
  const out = await Chat.adminListConversations({});
  expect(db.query).toHaveBeenCalledTimes(2);
  expect(out[0].members.map((m) => m.username)).toEqual(['ali', 'bilal']);
  expect(out[1].members).toHaveLength(1);
});

test('list with no conversations does not run the members query', async () => {
  db.query.mockResolvedValueOnce([[]]);
  expect(await Chat.adminListConversations({})).toEqual([]);
  expect(db.query).toHaveBeenCalledTimes(1);
});

test('one conversation: members, messages oldest first, missing -> null', async () => {
  db.query
    .mockResolvedValueOnce([[{ id: 29, type: 'direct' }]])
    .mockResolvedValueOnce([[{ id: 7, username: 'ali', email: 'a@x', role: 'member' }]])
    .mockResolvedValueOnce([[{ id: 3, body: 'c' }, { id: 2, body: 'b' }, { id: 1, body: 'a' }]]);
  const out = await Chat.adminGetConversation(29);
  expect(out.members).toHaveLength(1);
  expect(out.messages.map((m) => m.body)).toEqual(['a', 'b', 'c']);
  db.query.mockResolvedValueOnce([[]]);
  expect(await Chat.adminGetConversation(999)).toBeNull();
});
