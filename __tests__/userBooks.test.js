jest.mock('../config/database', () => ({ query: jest.fn() }));
const fs = require('fs');
const os = require('os');
const path = require('path');
const db = require('../config/database');
process.env.MARKET_FILES_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ub-'));
const svc = require('../services/userBooksService');
const { kindOf } = require('../utils/bookFiles');

beforeEach(() => db.query.mockReset());
const tmp = (name, buf) => { const p = path.join(os.tmpdir(), 'up-' + Math.random().toString(16).slice(2) + '-' + name); fs.writeFileSync(p, buf); return p; };

test('file kind comes from the bytes, not just the name', () => {
  expect(kindOf(Buffer.from('%PDF-1.7\n...'), 'a.pdf')).toBe('pdf');
  expect(kindOf(Buffer.from('%PDF-1.7'), 'a.epub')).toBeNull();
  expect(kindOf(Buffer.from('MZ\x90\x00 exe'), 'virus.pdf')).toBeNull();
  expect(kindOf(Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), Buffer.from('....mimetypeapplication/epub+zip')]), 'b.epub')).toBe('epub');
  expect(kindOf(Buffer.from('plain text'), 'n.txt')).toBe('txt');
  expect(kindOf(Buffer.from([65, 0, 66]), 'n.txt')).toBeNull();
});

test('a valid pdf is stored privately and listed', async () => {
  db.query.mockResolvedValueOnce([[{ n: 0, bytes: 0 }]]).mockResolvedValueOnce([{}]).mockResolvedValueOnce([[{ id: 'ub_x', title: 'My Notes', kind: 'pdf', size_bytes: 9, progress_pct: 0, position: null }]]);
  const p = tmp('My Notes.pdf', Buffer.from('%PDF-1.4 hi'));
  const b = await svc.add(7, { title: 'My Notes.pdf', tmpPath: p, originalName: 'My Notes.pdf' });
  expect(b.title).toBe('My Notes');
  const insert = db.query.mock.calls[1][1];
  expect(insert[1]).toBe(7); expect(insert[2]).toBe('My Notes'); expect(insert[3]).toBe('pdf');
  expect(fs.existsSync(p)).toBe(false); // temp upload removed
  expect(fs.readdirSync(path.join(process.env.MARKET_FILES_DIR, 'users', '7')).length).toBe(1);
});

test('rejects disguised files, too many books and a full quota — and cleans up', async () => {
  const bad = tmp('x.pdf', Buffer.from('not a pdf'));
  await expect(svc.add(7, { tmpPath: bad, originalName: 'x.pdf' })).rejects.toMatchObject({ status: 400, code: 'BAD_FILE' });
  expect(fs.existsSync(bad)).toBe(false);
  db.query.mockResolvedValueOnce([[{ n: svc.MAX_BOOKS, bytes: 0 }]]);
  await expect(svc.add(7, { tmpPath: tmp('a.txt', Buffer.from('hello')), originalName: 'a.txt' })).rejects.toMatchObject({ code: 'TOO_MANY_BOOKS' });
  db.query.mockResolvedValueOnce([[{ n: 1, bytes: svc.MAX_TOTAL }]]);
  await expect(svc.add(7, { tmpPath: tmp('b.txt', Buffer.from('hello')), originalName: 'b.txt' })).rejects.toMatchObject({ code: 'QUOTA' });
});

test('only the owner can reach the file; keys are validated', async () => {
  db.query.mockResolvedValueOnce([[]]);
  expect(await svc.filePath(7, 'ub_other')).toBeNull();
  db.query.mockResolvedValueOnce([[{ kind: 'pdf', file_key: '../../etc/passwd', title: 't' }]]);
  expect(await svc.filePath(7, 'ub_x')).toBeNull();
  db.query.mockResolvedValueOnce([[{ kind: 'pdf', file_key: 'a'.repeat(32) + '.pdf', title: 't' }]]);
  expect((await svc.filePath(7, 'ub_x')).path.endsWith(path.join('users', '7', 'a'.repeat(32) + '.pdf'))).toBe(true);
  expect(db.query.mock.calls[2][1]).toEqual(['ub_x', 7]);
});

test('progress keeps the furthest percent and a clean position', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
  await svc.saveProgress(7, 'ub_x', 140, { page: 12, junk: 1 });
  const [sql, params] = db.query.mock.calls[0];
  expect(sql).toContain('GREATEST(progress_pct');
  expect(params).toEqual([100, '{"page":12}', 'ub_x', 7]);
});
