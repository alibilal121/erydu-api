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
    // Extension from the whitelisted MIME type, never from the file name.
    const stamp = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, `${stamp}${ALLOWED[file.mimetype][0]}`);
  },
});

// MIME type → permitted extensions (first = the one stored). Both the MIME
// type and the file's extension must match an entry.
const ALLOWED = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'audio/mpeg': ['.mp3'],
  'audio/mp3': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/x-wav': ['.wav'],
  'audio/ogg': ['.ogg', '.oga'],
  'audio/mp4': ['.m4a', '.mp4'],
  'audio/m4a': ['.m4a'],
  'audio/x-m4a': ['.m4a'],
  'video/mp4': ['.mp4', '.m4v'],
};

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const ok = !!ALLOWED[file.mimetype] && ALLOWED[file.mimetype].includes(ext);
    cb(ok ? null : Object.assign(new Error('File type not allowed'), { status: 400 }), ok);
  },
});

function uploadSingle(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();
    const status = err.status || (err instanceof multer.MulterError ? 400 : 500);
    res.status(status).json({ error: status === 400 ? err.message : 'Upload failed' });
  });
}

router.post('/', auth, admin, uploadSingle, (req, res) => {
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
