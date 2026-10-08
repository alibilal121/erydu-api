jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
jest.mock('../services/chatService', () => ({ sendMessage: jest.fn() }));
jest.mock('../services/mailService', () => ({ send: jest.fn().mockResolvedValue() }));

const db = require('../config/database');
const Chat = require('../services/chatService');
const Mail = require('../services/mailService');
const S = require('../services/supportService');

const mockConn = { beginTransaction: jest.fn(), commit: jest.fn(), rollback: jest.fn(), release: jest.fn(), query: jest.fn() };
beforeEach(() => {
  jest.resetAllMocks();
  db.getConnection.mockResolvedValue(mockConn);
  mockConn.query.mockResolvedValue([{ insertId: 77 }]);
});

const ON = { is_enabled: 1, support_user_id: 5, email: 'support@erydu.com', whatsapp_number: '07701234567', welcome_en: 'Hi', welcome_ar: 'مرحبا', notify_email: 1 };

describe('publicInfo', () => {
  test('hides chat until a support account is chosen', async () => {
    db.query.mockResolvedValueOnce([[{ ...ON, support_user_id: null }]]);
    const i = await S.publicInfo();
    expect(i.enabled).toBe(true);
    expect(i.chat_enabled).toBe(false);
    expect(i.email).toBe('support@erydu.com');
    expect(i.whatsapp_number).toBe('9647701234567');
    expect(i).not.toHaveProperty('support_user_id');
  });
  test('is off before the migration exists', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'ER_NO_SUCH_TABLE' }));
    expect(await S.publicInfo()).toEqual({ enabled: false, chat_enabled: false });
  });
});

describe('openThread', () => {
  test('refuses while support is switched off', async () => {
    db.query.mockResolvedValueOnce([[{ ...ON, is_enabled: 0 }]]);
    await expect(S.openThread(9)).rejects.toThrow('not available');
  });

  test('creates the conversation once and sends the welcome in the learner language', async () => {
    db.query.mockResolvedValueOnce([[ON]]).mockResolvedValueOnce([[]]);
    const r = await S.openThread(9, 'ar');
    expect(r.conversation_id).toBe(77);
    expect(mockConn.commit).toHaveBeenCalled();
    expect(Chat.sendMessage).toHaveBeenCalledWith(77, 5, { body: 'مرحبا' });
  });

  test('reuses the existing conversation and brings it back if hidden', async () => {
    db.query.mockResolvedValueOnce([[ON]]).mockResolvedValueOnce([[{ conversation_id: 12 }]]).mockResolvedValue([{ affectedRows: 1 }]);
    const r = await S.openThread(9, 'en');
    expect(r.conversation_id).toBe(12);
    expect(db.getConnection).not.toHaveBeenCalled();
    expect(Chat.sendMessage).not.toHaveBeenCalled();
  });
});

describe('onMessage', () => {
  test('ignores conversations that are not support threads', async () => {
    db.query.mockResolvedValueOnce([[]]);
    await S.onMessage(3, 9, { body: 'hi' });
    expect(Mail.send).not.toHaveBeenCalled();
  });

  test('a learner message reopens the thread and mails the team', async () => {
    db.query
      .mockResolvedValueOnce([[{ user_id: 9, conversation_id: 3, last_notified_at: null }]])
      .mockResolvedValueOnce([{ affectedRows: 1 }])           // status open
      .mockResolvedValueOnce([[ON]])                           // settings
      .mockResolvedValueOnce([{ affectedRows: 1 }])           // last_notified_at
      .mockResolvedValueOnce([[{ username: 'ali', email: 'a@b.c' }]]);
    await S.onMessage(3, 9, { body: 'help <b>me</b>' });
    expect(Mail.send).toHaveBeenCalledTimes(1);
    expect(Mail.send.mock.calls[0][0]).toBe('support@erydu.com');
    expect(Mail.send.mock.calls[0][2]).toContain('&lt;b&gt;');
  });

  test('does not mail again within 30 minutes', async () => {
    db.query
      .mockResolvedValueOnce([[{ user_id: 9, conversation_id: 3, last_notified_at: new Date() }]])
      .mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([[ON]]);
    await S.onMessage(3, 9, { body: 'again' });
    expect(Mail.send).not.toHaveBeenCalled();
  });

  test('a staff reply only records the reply time', async () => {
    db.query.mockResolvedValueOnce([[{ user_id: 9, conversation_id: 3 }]]).mockResolvedValueOnce([{ affectedRows: 1 }]);
    await S.onMessage(3, 5, { body: 'sure' });
    expect(Mail.send).not.toHaveBeenCalled();
    expect(String(db.query.mock.calls[1][0])).toContain('last_staff_reply_at');
  });
});

describe('replyAs', () => {
  test('needs a support account', async () => {
    db.query.mockResolvedValueOnce([[{ ...ON, support_user_id: null }]]);
    await expect(S.replyAs(3, 'x')).rejects.toThrow('Choose the support account');
  });
  test('sends as the support account', async () => {
    db.query.mockResolvedValueOnce([[ON]]).mockResolvedValueOnce([[{ user_id: 9 }]]);
    Chat.sendMessage.mockResolvedValue({ id: 1 });
    const r = await S.replyAs(3, 'hello');
    expect(Chat.sendMessage).toHaveBeenCalledWith(3, 5, { body: 'hello' });
    expect(r.learnerId).toBe(9);
  });
});

describe('assistant (ask)', () => {
  const SCREEN = { bot_enabled: 1, bot_name: 'Bot', bot_daily_limit: 2, app_name: 'Erydu', faq_json: JSON.stringify([{ q_en: 'How do I reset my password?', a_en: 'Use Forgot password.' }]) };
  test('refuses while switched off', async () => {
    db.query.mockResolvedValueOnce([[{ ...SCREEN, bot_enabled: 0 }]]);
    await expect(S.ask(1, 'hello')).rejects.toThrow('not available');
  });
  test('stops at the daily limit', async () => {
    db.query.mockResolvedValueOnce([[SCREEN]]).mockResolvedValueOnce([[{ n: 2 }]]);
    const r = await S.ask(1, 'hello');
    expect(r.limited).toBe(true);
  });
  test('falls back to the FAQ when the AI is not set up', async () => {
    db.query.mockResolvedValueOnce([[SCREEN]]).mockResolvedValueOnce([[{ n: 0 }]]).mockResolvedValueOnce([[ON]]).mockResolvedValue([[]]);
    jest.doMock('../services/aiChat', () => ({ chat: jest.fn().mockRejectedValue(new Error('No AI provider configured')) }));
    const r = await S.ask(1, 'how do I reset my password');
    expect(r.source).toBe('faq');
    expect(r.answer).toBe('Use Forgot password.');
  });
  test('hands over to the team when nothing matches', async () => {
    db.query.mockResolvedValueOnce([[SCREEN]]).mockResolvedValueOnce([[{ n: 0 }]]).mockResolvedValueOnce([[ON]]).mockResolvedValue([[]]);
    const r = await S.ask(1, 'something unrelated entirely');
    expect(r.source).toBe('none');
  });
});
