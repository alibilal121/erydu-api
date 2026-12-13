const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const router = express.Router();
router.use(auth, admin);
router.post('/password', require('../middleware/rateLimiter').authLimiter, require('../controllers/accountPasswordController'));
const SELECT = 'SELECT id, username, email, avatar, role, created_at FROM users WHERE id = ?';
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(SELECT, [req.user.userId]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch { res.status(500).json({ error: 'Could not load profile' }); }
});
router.put('/', async (req, res) => {
  try {
    const body = req.body || {};
    if (Object.keys(body).some(k => !['username', 'avatar'].includes(k))) {
      return res.status(400).json({ error: 'Only your name and avatar can be updated here' });
    }
    const fields = [], values = [];
    if (body.username !== undefined) {
      const name = String(body.username).normalize('NFKC').trim();
      if ([...name].length < 3 || [...name].length > 50 || /[\p{Cc}\p{Cf}]/u.test(name)) {
        return res.status(400).json({ error: 'Username must be 3–50 characters' });
      }
      fields.push('username = ?'); values.push(name);
    }
    if (body.avatar !== undefined) {
      const avatar = body.avatar;
      if (avatar !== null && (typeof avatar !== 'string' || avatar.length > 500 ||
          (avatar && !/^(https:\/\/|\/media\/|\/api\/uploads\/|\/uploads\/|\/images\/)/.test(avatar)))) {
        return res.status(400).json({ error: 'Invalid avatar URL' });
      }
      fields.push('avatar = ?'); values.push(avatar || null);
    }
    if (!fields.length) return res.status(400).json({ error: 'Nothing to update' });
    values.push(req.user.userId);
    await db.query('UPDATE users SET ' + fields.join(', ') + ' WHERE id = ?', values);
    const [rows] = await db.query(SELECT, [req.user.userId]);
    res.json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Username already taken' });
    res.status(500).json({ error: 'Could not save profile' });
  }
});
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.post('/avatar', (req, res) => {
  upload.single('file')(req, res, async err => {
    if (err) return res.status(400).json({ error: 'Image must be under 5 MB' });
    const file = req.file, b = file?.buffer;
    let ext;
    if (b?.length > 12) {
      if (b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) ext = '.png';
      else if (b[0] === 255 && b[1] === 216 && b[2] === 255) ext = '.jpg';
      else if (/^GIF8[79]a$/.test(b.subarray(0, 6).toString())) ext = '.gif';
      else if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') ext = '.webp';
    }
    if (!ext) return res.status(400).json({ error: 'Use a PNG, JPEG, GIF or WebP image' });
    try {
      const dir = '/path/to/local/workspace/realtime.erydu.com/media/avatars';
      await fs.mkdir(dir, { recursive: true });
      const name = req.user.userId + '-' + crypto.randomUUID() + ext;
      await fs.writeFile(path.join(dir, name), b, { flag: 'wx', mode: 0o644 });
      res.json({ url: 'https://realtime.erydu.com/media/avatars/' + name });
    } catch { res.status(500).json({ error: 'Could not upload avatar' }); }
  });
});
module.exports = router;
