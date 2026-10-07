jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('child_process', () => ({ spawn: jest.fn(() => ({ pid: 4242, unref: jest.fn() })) }));
const db = require('../config/database');
const { spawn } = require('child_process');
const svc = require('../services/libraryAdminService');
beforeEach(() => { db.query.mockReset(); spawn.mockClear(); });
afterAll(() => { require('fs').rmSync(require('path').join(__dirname, '..', 'tmp', 'jobs'), { recursive: true, force: true }); });

test('only valid language, stage and status values are accepted', async () => {
  await expect(svc.updateBook('mb_1', { language: 'ar; DROP' })).rejects.toMatchObject({ status: 400 });
  await expect(svc.updateBook('mb_1', { stage: 'wizard' })).rejects.toMatchObject({ status: 400 });
  await expect(svc.updateBook('mb_1', { status: 'deleted' })).rejects.toMatchObject({ status: 400 });
  await expect(svc.updateBook('mb_1', {})).rejects.toMatchObject({ status: 400 });
  expect(db.query).not.toHaveBeenCalled();
});

test('a book can be unpublished and is limited to the library account', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
  await svc.updateBook('mb_1', { status: 'archived', language: 'fr', stage: 'primary' });
  const [sql, params] = db.query.mock.calls[0];
  expect(sql).toContain("u.username = 'erydu-library'");
  expect(sql).toContain('b.status = ?');
  expect(params).toEqual(['fr', 'primary', 'archived', 'mb_1']);
  db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
  await expect(svc.updateBook('mb_other', { status: 'archived' })).rejects.toMatchObject({ status: 404 });
});

test('import jobs only take numeric book ids and run node directly, not a shell', () => {
  expect(() => svc.startJob('books', { ids: ['abc', '1; rm -rf /'] })).toThrow('at least one');
  const { id } = svc.startJob('books', { ids: [1342, '11', 'x'], language: 'en' });
  expect(id).toMatch(/^[a-f0-9]{12}$/);
  const [bin, args, opts] = spawn.mock.calls[0];
  expect(bin).toBe(process.execPath);
  expect(args).toEqual(expect.arrayContaining(['--ids', '1342,11']));
  expect(opts.detached).toBe(true);
  expect(opts.shell).toBeUndefined();
});

test('audio jobs only accept a marketplace book id', () => {
  expect(() => svc.startJob('audio', { bookId: 'mb_1; ls' })).toThrow('Invalid book');
  expect(() => svc.startJob('nope', {})).toThrow('Unknown job');
  svc.startJob('audio', { bookId: 'mb_c35a66b1f2822f7f3bf5f13d' });
  expect(spawn.mock.calls[0][1]).toEqual(expect.arrayContaining(['--book', 'mb_c35a66b1f2822f7f3bf5f13d']));
});

test('job status rejects ids that are not job ids', () => {
  expect(() => svc.jobStatus('../etc/passwd')).toThrow('Invalid job');
});
