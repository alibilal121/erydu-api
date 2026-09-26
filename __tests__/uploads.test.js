// Upload whitelists: nothing but the expected media types reaches disk, and
// the stored extension always comes from the whitelisted MIME type.
const os = require('os');
const fs = require('fs');
const path = require('path');

const MEDIA = fs.mkdtempSync(path.join(os.tmpdir(), 'media-'));
process.env.MEDIA_ROOT = MEDIA;

jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => {
  req.user = { userId: 42, role: req.headers['x-role'] || 'user' };
  next();
});
jest.mock('../middleware/admin', () => (req, res, next) => next());

const express = require('express');
const request = require('supertest');
const db = require('../config/database');

const HTML = Buffer.from('<html><script>alert(1)</script></html>');
const speakingDir = path.join(MEDIA, 'audio', 'speaking');
const uploadsRoot = path.join(__dirname, '..', 'public', 'uploads');

function mount(prefix, router) {
  const a = express();
  a.use(express.json());
  a.use(prefix, router);
  return a;
}

const listFiles = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : []);
const created = [];

beforeEach(() => jest.resetAllMocks());
afterAll(() => {
  for (const f of created) fs.rmSync(f, { force: true });
  fs.rmSync(MEDIA, { recursive: true, force: true });
});

describe('POST /learning/speaking/submissions', () => {
  const app = () => mount('/learning', require('../routes/learning-aliases'));

  test('an .html file sent as text/html is refused and nothing is written', async () => {
    const r = await request(app()).post('/learning/speaking/submissions?prompt_id=1')
      .attach('audio', HTML, { filename: 'evil.html', contentType: 'text/html' });
    expect(r.status).toBe(400);
    expect(listFiles(speakingDir)).toEqual([]);
  });

  test('audio named evil.html is stored with the audio extension', async () => {
    db.query.mockResolvedValue([{ insertId: 1 }]);
    const r = await request(app()).post('/learning/speaking/submissions?prompt_id=1')
      .attach('audio', Buffer.from('fake'), { filename: 'evil.html', contentType: 'audio/webm;codecs=opus' });
    expect([200, 201]).toContain(r.status);
    const files = listFiles(speakingDir);
    expect(files.length).toBe(1);
    expect(files[0]).toMatch(/^sp_42_\d+\.webm$/);
  });

  test('a failed request leaves no file behind', async () => {
    const before = listFiles(speakingDir).length;
    const r = await request(app()).post('/learning/speaking/submissions')
      .attach('audio', Buffer.from('fake'), { filename: 'a.webm', contentType: 'audio/webm' });
    expect(r.status).toBe(400); // no prompt_id
    await new Promise((ok) => setTimeout(ok, 50));
    expect(listFiles(speakingDir).length).toBe(before);
  });

  test('audio_url must be our media path or https', async () => {
    let r = await request(app()).post('/learning/speaking/submissions')
      .send({ prompt_id: 1, audio_url: 'javascript:alert(1)' });
    expect(r.status).toBe(400);
    r = await request(app()).post('/learning/speaking/submissions')
      .send({ prompt_id: 1, audio_url: '/media/../../etc/passwd' });
    expect(r.status).toBe(400);
  });
});

describe('POST /admin/upload', () => {
  const app = () => mount('/admin/upload', require('../routes/uploadRoutes'));

  test('x.html sent as image/png is refused', async () => {
    const r = await request(app()).post('/admin/upload')
      .attach('file', HTML, { filename: 'x.html', contentType: 'image/png' });
    expect(r.status).toBe(400);
  });

  test('x.png sent as text/html is refused', async () => {
    const r = await request(app()).post('/admin/upload')
      .attach('file', HTML, { filename: 'x.png', contentType: 'text/html' });
    expect(r.status).toBe(400);
  });

  test('a real PNG is stored as .png', async () => {
    const r = await request(app()).post('/admin/upload')
      .attach('file', Buffer.from([0x89, 0x50, 0x4e, 0x47]), { filename: 'Photo.PNG', contentType: 'image/png' });
    expect(r.status).toBe(200);
    expect(r.body.filename).toMatch(/\.png$/);
    created.push(path.join(uploadsRoot, 'images', r.body.filename));
  });
});

describe('POST /media/upload (SVG)', () => {
  const app = () => mount('/media', require('../routes/mediaRoutes'));
  const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');

  test('a learner cannot upload SVG', async () => {
    const r = await request(app()).post('/media/upload')
      .attach('file', SVG, { filename: 'x.svg', contentType: 'image/svg+xml' });
    expect(r.status).toBe(400);
  });
});
