// Only this additive release; never runs unrelated pending migrations.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const stories = require('../seed/english-unit-stories.json');
async function main() {
  const apply = process.argv.includes('--apply');
  const [units] = await db.query('SELECT id FROM units WHERE course_id = ?', ['english-essentials']);
  const actual = new Set(units.map(u => u.id));
  if (stories.length !== units.length || stories.some(s => !actual.has(s.unit_id))) throw new Error('English unit/content mismatch');
  if (!apply) { console.log(`Ready: ${stories.length} English unit stories. Pass --apply after backup.`); return; }
  const migration = fs.readFileSync(path.join(__dirname, '../migrations/2026-10-05-unit-story-learning.sql'), 'utf8');
  for (const statement of migration.split(';').map(s => s.trim()).filter(Boolean)) await db.query(statement);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (const s of stories) {
      await conn.query(`INSERT IGNORE INTO stories (id, course_id, unit_id, title, title_ar, description, description_ar,
        cover_image_url, audio_url, difficulty, xp_reward, order_number, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 1)`,
        [s.id, s.course_id, s.unit_id, s.title, s.title_ar, s.description, s.description_ar, s.cover_image_url, s.audio_url || null, s.difficulty, s.order]);
      await conn.query('INSERT IGNORE INTO story_learning_meta (story_id, level_label, scene, image_index, questions) VALUES (?, ?, ?, ?, ?)',
        [s.id, s.level_label, s.scene, s.image_index, JSON.stringify(s.questions)]);
      for (let i = 0; i < s.lines.length; i++) {
        const line = s.lines[i], id = `${s.id}-l${String(i + 1).padStart(2, '0')}`;
        await conn.query('INSERT IGNORE INTO story_lines (id, story_id, speaker, line_text, line_translation, order_number, audio_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [id, s.id, line.speaker, line.text, line.translation_ar, i + 1, line.audio_url || null]);
        if (line.audio_url) await conn.query('UPDATE story_lines SET audio_url=? WHERE id=? AND line_text=?', [line.audio_url, id, line.text]);
        await conn.query('INSERT IGNORE INTO story_line_translations (line_id, lang, text) VALUES (?, ?, ?)', [id, 'ar', line.translation_ar]);
        await conn.query('INSERT IGNORE INTO story_line_translations (line_id, lang, text) VALUES (?, ?, ?)', [id, 'en', line.text]);
      }
    }
    await conn.commit();
    console.log(`Published ${stories.length} English unit stories; existing content retained.`);
  } catch (e) { await conn.rollback(); throw e; }
  finally { conn.release(); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => db.end());
