const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');
const util = require('util');
const execFileAsync = util.promisify(execFile);
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const MEDIA_ROOT = '/path/to/local/workspace/realtime.erydu.com/media';

// ── Allowed uploads ──────────────────────────
// mime → permitted extensions (first one is canonical). The stored extension
// must match the declared type: the web server picks handlers by extension,
// so a "text/plain" named x.php must never land on disk as .php.
const ALLOWED = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/jpg': ['.jpg', '.jpeg'],
  'image/gif': ['.gif'],
  'image/svg+xml': ['.svg'],
  'image/webp': ['.webp'],
  'audio/mpeg': ['.mp3'],
  'audio/mp3': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/ogg': ['.ogg', '.oga', '.opus'],
  'audio/m4a': ['.m4a'],
  'audio/x-m4a': ['.m4a'],
  'audio/webm': ['.webm', '.weba'],
  'audio/mp4': ['.m4a', '.mp4'],
  'audio/aac': ['.aac', '.m4a'],
  'audio/opus': ['.opus', '.ogg'],
  'video/mp4': ['.mp4', '.m4v'],
  'video/webm': ['.webm'],
  'video/quicktime': ['.mov'],
  'video/x-matroska': ['.mkv'],
  // Chat file attachments
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
};
const DOCUMENT_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);
// Some browsers/OSes send Word files as a generic type; trust the extension only for these.
const DOC_BY_EXT = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain',
};
const GENERIC_MIMES = new Set(['application/octet-stream', 'application/x-msdownload', '']);

// Voice messages can arrive from very different recorders -- the Flutter
// app records AAC/.m4a, but browsers' MediaRecorder API (used by the React
// web client) produces WebM/Opus, which iOS's AVPlayer (used by the
// `audioplayers` package on Flutter/iOS) cannot decode at all ("Failed to
// set playerItem"). Rather than chase per-platform codec support, every
// audio upload is normalized server-side to AAC-in-M4A, a format every
// platform here (iOS, Android, all browsers) can already play natively.
const FFMPEG_BIN = '/path/to/local/workspace/bin/ffmpeg';

async function transcodeAudioToM4a(inputPath) {
  const outputPath = inputPath.replace(/\.[^.]+$/, '') + '.m4a';
  await execFileAsync(FFMPEG_BIN, [
    '-y', '-i', inputPath, '-vn', '-c:a', 'aac', '-b:a', '96k', outputPath,
  ]);
  return outputPath;
}

const MAX_UPLOAD_BYTES = 150 * 1024 * 1024;  // images / audio / video
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024; // documents (matches the chat UI limit)

function folderFor(mime) {
  if (DOCUMENT_MIMES.has(mime)) return 'documents';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime.startsWith('video/')) return 'video';
  return 'images';
}

// ── Multer config ────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(MEDIA_ROOT, folderFor(file.mimetype));
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const origExt = path.extname(file.originalname).toLowerCase();
    const permitted = ALLOWED[file.mimetype] || [];
    const ext = permitted.includes(origExt) ? origExt : permitted[0];
    const base = path.basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-z0-9_-]/gi, '_')
      .slice(0, 40) || 'file';
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, `${base}-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (req, file, cb) => {
    // Generic type + a known document extension → treat as that document type
    if (GENERIC_MIMES.has(file.mimetype || '')) {
      const byExt = DOC_BY_EXT[path.extname(file.originalname).toLowerCase()];
      if (byExt) file.mimetype = byExt;
    }
    // SVG can carry script that runs when the file is opened directly,
    // so only staff who already administer the site may upload it.
    if (file.mimetype === 'image/svg+xml' && !['admin', 'developer'].includes(req.user && req.user.role)) {
      return cb(new Error('Unsupported file type: ' + file.mimetype));
    }
    if (ALLOWED[file.mimetype]) cb(null, true);
    else cb(new Error('Unsupported file type: ' + file.mimetype));
  },
});

// Multer errors (bad type, too big) skip the route's try/catch and would surface as 500s.
// Turn the ones caused by the uploaded file into 400s with a readable message.
function uploadSingle(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: `File too large (max ${MAX_UPLOAD_BYTES / 1024 / 1024} MB)` });
    }
    const msg = err.message || 'Upload failed';
    const isUserError = msg.startsWith('Unsupported file type') || err instanceof multer.MulterError;
    return res.status(isUserError ? 400 : 500).json({ error: msg });
  });
}

// ── Upload (admin only) ──────────────────────
router.post(
  '/upload',
  auth,
  uploadSingle,
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file' });
      if (DOCUMENT_MIMES.has(req.file.mimetype) && req.file.size > MAX_DOCUMENT_BYTES) {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ error: 'File too large (max 20 MB)' });
      }

      let mime = req.file.mimetype || '';
      let filename = req.file.filename;
      let size = req.file.size;

      if (mime.startsWith('audio/')) {
        try {
          const outputPath = await transcodeAudioToM4a(req.file.path);
          if (outputPath !== req.file.path) fs.unlink(req.file.path, () => {});
          filename = path.basename(outputPath);
          size = fs.statSync(outputPath).size;
          mime = 'audio/mp4';
        } catch (transcodeErr) {
          // Keep the original file rather than fail the whole send -- a
          // voice message that might not play everywhere beats one that
          // never sends.
          console.error('audio transcode failed, keeping original:', transcodeErr.message);
        }
      }

      const folder = path.basename(req.file.destination);
      const urlPath = `/media/${folder}/${filename}`;

      // Record in the media table (columns match the live schema: id is a string PK without default)
      try {
        const mediaType = mime.startsWith('image/') ? 'image'
          : mime.startsWith('audio/') ? 'audio'
          : mime.startsWith('video/') ? 'video'
          : DOCUMENT_MIMES.has(mime) ? 'document'
          : 'other';
        await db.query(
          `INSERT INTO media (id, filename, original_name, media_type, url, mime_type, file_size, uploaded_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            crypto.randomUUID(),
            filename,
            (req.file.originalname || filename).slice(0, 255),
            mediaType,
            urlPath,
            mime,
            size,
            req.user.userId,
          ]
        );
      } catch (dbErr) {
        // Media table may not have those exact columns; log but don't fail
        console.warn('media table insert skipped:', dbErr.message);
      }

      res.json({
        success: true,
        url: urlPath,
        filename,
        mime,
        size,
      });
    } catch (e) {
      console.error('upload error:', e);
      // Multer fileFilter errors are user errors, not server errors
      const msg = e.message || 'Upload failed';
      const isUserError = msg.startsWith('Unsupported file type') || msg.includes('File too large');
      res.status(isUserError ? 400 : 500).json({ error: msg });
    }
  }
);

// ── List uploaded media (admin only) ─────────
router.get('/list', auth, admin, async (req, res) => {
  try {
    const folders = ['images', 'audio', 'video'];
    const result = {};
    for (const f of folders) {
      const dir = path.join(MEDIA_ROOT, f);
      if (!fs.existsSync(dir)) {
        result[f] = [];
        continue;
      }
      const files = fs.readdirSync(dir).map(name => {
        const st = fs.statSync(path.join(dir, name));
        return {
          name,
          url: `/media/${f}/${name}`,
          size: st.size,
          modified: st.mtime,
        };
      });
      result[f] = files.sort((a, b) =>
        new Date(b.modified) - new Date(a.modified)
      );
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Delete media (admin only) ────────────────
// DELETE by filename — scans all media folders and removes the matching file.
// Companion to the 2-segment DELETE /:folder/:filename below.
// The media table isn't consulted: the filesystem is the source of truth for this route.
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    // MEDIA_ROOT comes from module scope (line 10)

    const target = String(req.params.id || '');
    if (!target || target.includes('..') || target.includes('/') || target.includes('\\')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }

    const folders = ['images', 'audio', 'video'];
    for (const f of folders) {
      const fp = path.join(MEDIA_ROOT, f, target);
      if (fs.existsSync(fp)) {
        fs.unlinkSync(fp);
        return res.json({ ok: true, folder: f, filename: target });
      }
    }
    return res.status(404).json({ error: 'File not found in any media folder' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:folder/:filename', auth, admin, async (req, res) => {
  try {
    const { folder, filename } = req.params;
    if (!['images', 'audio', 'video'].includes(folder)) {
      return res.status(400).json({ error: 'Invalid folder' });
    }
    if (filename.includes('..') || filename.includes('/')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const fp = path.join(MEDIA_ROOT, folder, filename);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ── GET / — list all media (admin panel calls /api/media?type=all&search=) ──
router.get('/', auth, admin, async (req, res) => {
  try {
    const type = (req.query.type || 'all').toString();
    const search = (req.query.search || '').toString().toLowerCase();
    const folders = type === 'all' ? ['images', 'audio', 'video'] : [type];

    const out = [];
    for (const f of folders) {
      const dir = path.join(MEDIA_ROOT, f);
      if (!fs.existsSync(dir)) continue;
      const names = fs.readdirSync(dir);
      for (const name of names) {
        if (search && !name.toLowerCase().includes(search)) continue;
        const st = fs.statSync(path.join(dir, name));
        out.push({
          name: name,
          filename: name,
          url: '/media/' + f + '/' + name,
          type: f,
          folder: f,
          size: st.size,
          modified: st.mtime,
          created_at: st.birthtime || st.mtime,
        });
      }
    }

    out.sort((a, b) => new Date(b.modified) - new Date(a.modified));
    res.json(out.slice(0, 500));
  } catch (e) {
    console.error('media list error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
