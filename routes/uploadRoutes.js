const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Storage config
function kindOf(file) {
  if (file.mimetype.startsWith('video')) return 'videos';
  if (file.mimetype.startsWith('audio')) return 'audio';
  return 'images';
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const kind = kindOf(file);
    const dir = path.join(__dirname, '..', 'public', 'uploads', kind);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const stamp = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, `${stamp}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|mp3|wav|ogg|m4a|mp4/;
    const ok = allowed.test(file.mimetype) ||
               allowed.test(path.extname(file.originalname).toLowerCase());
    cb(ok ? null : new Error('File type not allowed'), ok);
  },
});

router.post('/', auth, admin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const kind = kindOf(req.file);
  const url = `/api/uploads/${kind}/${req.file.filename}`;

  res.json({
    success: true,
    url,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

module.exports = router;
