#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { buildManifest, csv } = require('./lib/courseAudioManifest');
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== '--out' || !path.isAbsolute(args[1])) {
  console.error('Usage: node scripts/export-course-audio-manifest.js --out /absolute/new/report-directory');
  process.exit(2);
}
const output = args[1];
const db = require(path.join(process.cwd(), 'config/database'));
(async () => {
  let conn;
  try {
    conn = await db.getConnection();
    await conn.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
    const [courses] = await conn.query("SELECT id,language,level,is_published FROM courses WHERE id <> 'school' ORDER BY id");
    const [exercises] = await conn.query(`SELECT e.id,e.lesson_id,u.id AS unit_id,u.course_id,e.type,e.question,
      e.options,e.correct_answer,e.audio_url,e.metadata FROM exercises e
      JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id JOIN courses c ON c.id=u.course_id
      WHERE c.id <> 'school' ORDER BY c.id,u.order_number,l.order_number,e.order_number,e.id`);
    const [vocabulary] = await conn.query("SELECT id,course_id,word,translation,translation_ar,example_sentence,audio_url FROM vocabulary WHERE course_id <> 'school' ORDER BY course_id,id");
    const [speaking_prompts] = await conn.query("SELECT id,course_id,unit_id,target_text,example_audio_url FROM speaking_prompts WHERE course_id <> 'school' ORDER BY course_id,id");
    const [story_lines] = await conn.query(`SELECT l.id,s.course_id,s.unit_id,l.line_text,l.audio_url FROM story_lines l
      JOIN stories s ON s.id=l.story_id WHERE s.course_id <> 'school' ORDER BY s.course_id,s.id,l.order_number,l.id`);
    const [radio_lines] = await conn.query(`SELECT l.id,r.course_id,r.unit_id,l.text,l.audio_url FROM radio_lines l
      JOIN radio_episodes r ON r.id=l.episode_id WHERE r.course_id <> 'school' ORDER BY r.course_id,r.id,l.order_number,l.id`);
    await conn.rollback(); // read-only snapshot has no changes to commit
    const manifest = buildManifest({courses,exercises,vocabulary,speaking_prompts,story_lines,radio_lines});
    fs.mkdirSync(output, {mode:0o700}); // must be new; refuses to overwrite any prior report
    const write = (name, content) => fs.writeFileSync(path.join(output,name),content,{mode:0o600,flag:'wx'});
    write('manifest.json', JSON.stringify(manifest,null,2)+'\n');
    const missing = manifest.slots.filter(s => !['stored_url_unchecked','needs_text_or_locale_review'].includes(s.status));
    const columns=['language','course_id','level','locale','text','role','source_id','unit_id','lesson_id','table','field','option_index','slot_id','recording_key','suggested_filename','status','locale_source','client_note'];
    write('missing-slots.csv',csv(missing,columns));
    write('needs-review.csv',csv(manifest.slots.filter(s=>s.status==='needs_text_or_locale_review'),[...columns,'review_reason']));
    const recordingColumns=['locale','text','recording_key','suggested_filename','missing_slots','new_audio_url','pronunciation_reviewed','reviewer','provenance','reuse_rights'];
    write('record-once.csv',csv(manifest.recordings.filter(r=>r.missing_slots>0),recordingColumns));
    write('all-recordings.csv',csv(manifest.recordings,recordingColumns));
    fs.mkdirSync(path.join(output,'by-language'),{mode:0o700});
    for (const locale of new Set(manifest.recordings.map(r=>r.locale)))
      write(`by-language/${locale}.csv`,csv(manifest.recordings.filter(r=>r.locale===locale),recordingColumns));
    write('summary.json',JSON.stringify(manifest.summary,null,2)+'\n');
    console.log(JSON.stringify({output,...manifest.summary},null,2));
  } finally {
    if (conn) { try {await conn.rollback();} catch {} conn.release(); }
    await db.end();
  }
})().catch(e=>{console.error('Audio export failed:',e.code||e.name||'ERROR');process.exitCode=1});
