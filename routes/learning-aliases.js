// Aliases for paths the daybook-web frontend calls but the backend
// historically served under different prefixes.
//
// Frontend expects:
//   GET    /learning/roleplay/scenarios/:id
//   POST   /learning/roleplay/sessions              { scenario_id }
//   GET    /learning/roleplay/sessions/:id
//   POST   /learning/roleplay/sessions/:id/message  { text | message, scenario_id }
//   GET    /learning/roleplay/scenarios/:id/sessions
//   GET    /learning/speaking/prompts/:id
//   POST   /learning/speaking/submissions           (multipart, field "audio")
//
// The existing /learning router handles the list endpoints. This one
// only adds the missing per-item and write endpoints.

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('../config/database');
const auth = require('../middleware/auth');
const AIConfig = require('../services/aiConfig');

// ───────────────────────── ROLEPLAY ─────────────────────────

router.get('/roleplay/scenarios/:id', auth, async (req, res) => {
  try {
    const [[row]] = await db.query('SELECT * FROM roleplay_scenarios WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Scenario not found' });
    res.json({ ...row, opening_line: row.starter_message });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/roleplay/sessions', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const scenario_id = req.body && req.body.scenario_id;
    if (!scenario_id) return res.status(400).json({ error: 'scenario_id required' });
    const [[sc]] = await db.query('SELECT id FROM roleplay_scenarios WHERE id = ?', [scenario_id]);
    if (!sc) return res.status(404).json({ error: 'Scenario not found' });
    const [r] = await db.query(
      'INSERT INTO roleplay_sessions (user_id, scenario_id, completed, message_count, xp_earned) VALUES (?, ?, 0, 0, 0)',
      [userId, scenario_id]
    );
    res.status(201).json({ id: r.insertId, scenario_id, user_id: userId, message_count: 0 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/roleplay/sessions/:id', auth, async (req, res) => {
  try {
    const [[row]] = await db.query(
      'SELECT * FROM roleplay_sessions WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );
    if (!row) return res.status(404).json({ error: 'Session not found' });
    res.json(row);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/roleplay/scenarios/:id/sessions', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM roleplay_sessions WHERE scenario_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.params.id, req.user.userId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

async function callAI(systemPrompt, userMessage) {
  const cfg = await AIConfig.getFirstWorkingProvider();
  if (!cfg) throw new Error('No AI provider configured');
  const { provider, model, key } = cfg;

  const url = provider === 'deepseek'
    ? 'https://api.deepseek.com/chat/completions'
    : (provider === 'openai'
        ? 'https://api.openai.com/v1/chat/completions'
        : (provider === 'gemini'
            ? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
            : null));
  if (!url) throw new Error('Unknown AI provider: ' + provider);

  const body = {
    model: model || 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    max_tokens: 250,
    temperature: 0.7,
  };

  const r = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + key,
    },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (data.error) throw new Error(data.error.message || 'AI error');
  return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
}

router.post('/roleplay/sessions/:id/message', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    let sessionId = req.params.id;
    const body = req.body || {};
    const userMsg = (body.text || body.message || '').trim();
    if (!userMsg) return res.status(400).json({ error: 'text or message required' });
    if (userMsg.length > 500) return res.status(400).json({ error: 'message too long' });

    let session;
    if (sessionId === 'new' || !sessionId) {
      const scenario_id = body.scenario_id;
      if (!scenario_id) return res.status(400).json({ error: 'scenario_id required for new session' });
      const [r] = await db.query(
        'INSERT INTO roleplay_sessions (user_id, scenario_id, completed, message_count, xp_earned) VALUES (?, ?, 0, 0, 0)',
        [userId, scenario_id]
      );
      sessionId = r.insertId;
      session = { id: sessionId, scenario_id };
    } else {
      const [[s]] = await db.query(
        'SELECT * FROM roleplay_sessions WHERE id = ? AND user_id = ?',
        [sessionId, userId]
      );
      if (!s) return res.status(404).json({ error: 'Session not found' });
      session = s;
    }

    const [[scenario]] = await db.query('SELECT * FROM roleplay_scenarios WHERE id = ?', [session.scenario_id]);
    if (!scenario) return res.status(404).json({ error: 'Scenario not found' });

    const sysPrompt = scenario.system_prompt
      || ('You are ' + (scenario.character_name || 'a friendly tutor') + ' in ' + (scenario.setting_description || 'a language-learning roleplay') + '. Reply briefly (1-2 sentences) in the target language with a short English hint in parentheses.');

    let reply = '';
    try {
      reply = await callAI(sysPrompt, userMsg);
    } catch (e) {
      console.error('roleplay AI failed:', e.message);
      reply = "I'm not sure how to respond right now. Let's keep going!";
    }

    await db.query(
      'UPDATE roleplay_sessions SET message_count = message_count + 1, updated_at = NOW() WHERE id = ?',
      [sessionId]
    );

    res.json({ session_id: sessionId, reply, text: reply });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ───────────────────────── SPEAKING ─────────────────────────

router.get('/speaking/prompts/:id', auth, async (req, res) => {
  try {
    const [[row]] = await db.query('SELECT * FROM speaking_prompts WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Prompt not found' });
    res.json(row);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const SPEAKING_DIR = path.join(process.env.MEDIA_ROOT || '/home/eryducom/realtime.erydu.com/media', 'audio', 'speaking');
fs.mkdirSync(SPEAKING_DIR, { recursive: true });

// Audio only. The stored extension comes from the (whitelisted) MIME type,
// never from the uploaded file name: /media is served by the web server,
// which picks handlers by extension.
const SPEAKING_AUDIO = {
  'audio/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/opus': '.opus',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/mp4': '.m4a',
  'audio/m4a': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/aac': '.aac',
  'video/webm': '.webm', // some browsers label MediaRecorder audio as video/webm
};
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, SPEAKING_DIR),
    filename: (req, file, cb) => {
      cb(null, 'sp_' + req.user.userId + '_' + Date.now() + SPEAKING_AUDIO[file.mimetype]);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const mime = String(file.mimetype || '').split(';')[0].trim().toLowerCase();
    file.mimetype = mime;
    if (SPEAKING_AUDIO[mime]) cb(null, true);
    else cb(Object.assign(new Error('Unsupported audio type: ' + (mime || 'unknown')), { status: 400 }));
  },
});
// Multer errors (wrong type, too big) → 400 instead of an unhandled 500.
function speakingUpload(req, res, next) {
  upload.single('audio')(req, res, (err) => {
    if (!err) return next();
    const status = err.status || (err instanceof multer.MulterError ? 400 : 500);
    res.status(status).json({ error: status === 400 ? err.message : 'Upload failed' });
  });
}

router.post('/speaking/submissions', auth, speakingUpload, async (req, res) => {
  // Don't leave an orphan file on disk when the request fails.
  const discard = () => { if (req.file) fs.unlink(req.file.path, () => {}); };
  try {
    const userId = req.user.userId;
    const promptId = (req.body && req.body.prompt_id) || req.query.prompt_id;
    if (!promptId) { discard(); return res.status(400).json({ error: 'prompt_id required' }); }

    let audioUrl = null;
    if (req.file) {
      audioUrl = '/media/audio/speaking/' + req.file.filename;
    } else if (req.body && req.body.audio_url) {
      // Already-uploaded file: our own media path or an https URL only.
      const u = String(req.body.audio_url);
      if (u.includes('..') || !/^\/media\/[\w\-./]+$/.test(u) && !/^https:\/\/[^\s"'<>]+$/.test(u)) {
        return res.status(400).json({ error: 'invalid audio_url' });
      }
      audioUrl = u;
    } else {
      return res.status(400).json({ error: 'audio file required' });
    }

    const seconds = parseFloat((req.body && (req.body.duration_seconds || req.body.duration_ms)) || 0);
    const durationMs = (req.body && req.body.duration_seconds) ? Math.round(seconds * 1000) : Math.round(seconds);

    const [r] = await db.query(
      `INSERT INTO speaking_submissions (user_id, prompt_id, audio_url, duration_ms, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [userId, promptId, audioUrl, durationMs]
    );

    res.status(201).json({ id: r.insertId, status: 'pending', audio_url: audioUrl });
  } catch (e) {
    discard();
    console.error('speaking submission:', e);
    res.status(500).json({ error: e.message });
  }
});


// ───────────────────────── STORIES (learning-prefixed) ─────────────────────────

router.get('/stories/:id', auth, async (req, res) => {
  try {
    const [[row]] = await db.query('SELECT * FROM stories WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Story not found' });
    res.json(row);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/stories/:id/lines', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM story_lines WHERE story_id = ? ORDER BY line_order ASC',
      [req.params.id]
    ).catch(async () => {
      const [alt] = await db.query('SELECT * FROM story_lines WHERE story_id = ? ORDER BY id ASC', [req.params.id]);
      return [alt];
    });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/stories/:id/complete', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    // best-effort insert into any progress table
    await db.query(
      'INSERT INTO learning_events (user_id, event_type, lesson_id, metadata) VALUES (?, ?, ?, ?)',
      [userId, 'story_complete', req.params.id, JSON.stringify({ story_id: req.params.id })]
    ).catch(() => {});
    res.json({ ok: true, story_id: req.params.id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ───────────────────────── GUIDEBOOK ─────────────────────────

router.get('/guidebook/:unitId', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM guidebooks WHERE unit_id = ? LIMIT 1', [req.params.unitId]);
    if (rows.length === 0) {
      return res.json({ id: null, unitId: req.params.unitId, title: 'No guidebook yet', grammarNotes: '', keyPhrases: '', tips: '' });
    }
    const g = rows[0];
    res.json({
      id: g.id,
      unitId: g.unit_id,
      title: g.title,
      grammarNotes: g.grammar_notes || '',
      keyPhrases: g.key_phrases || '',
      tips: g.tips || '',
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ───────────────────────── MATCH MADNESS ─────────────────────────

router.post('/match-madness/score', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { score = 0, duration_ms = 0 } = req.body || {};
    await db.query(
      'INSERT INTO match_madness_scores (user_id, score, duration_ms) VALUES (?, ?, ?)',
      [userId, score, duration_ms]
    ).catch(() => {});
    res.json({ ok: true, score });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ───────────────────────── SIDE QUESTS ─────────────────────────

router.post('/side-quests/:id/start', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    await db.query(
      `INSERT INTO side_quest_progress (user_id, quest_id, completed, best_score, attempts, started_at)
       VALUES (?, ?, 0, 0, 0, NOW())
       ON DUPLICATE KEY UPDATE started_at = NOW()`,
      [userId, req.params.id]
    ).catch(() => {});
    res.json({ ok: true, quest_id: req.params.id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/side-quests/:id/submit', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { score = 0, answers = [] } = req.body || {};
    await db.query(
      `INSERT INTO side_quest_progress (user_id, quest_id, completed, best_score, attempts, updated_at)
       VALUES (?, ?, 1, ?, 1, NOW())
       ON DUPLICATE KEY UPDATE
         attempts = attempts + 1,
         best_score = GREATEST(COALESCE(best_score, 0), VALUES(best_score)),
         completed = 1,
         updated_at = NOW()`,
      [userId, req.params.id, score]
    ).catch(() => {});
    res.json({ ok: true, score });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ───────────────────────── RADIO ─────────────────────────

router.post('/radio/episodes/:id/play', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    await db.query(
      `INSERT INTO user_radio_progress (user_id, episode_id, last_line_index, updated_at)
       VALUES (?, ?, 0, NOW())
       ON DUPLICATE KEY UPDATE updated_at = NOW()`,
      [userId, req.params.id]
    ).catch(() => {});
    res.json({ ok: true, episode_id: req.params.id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
