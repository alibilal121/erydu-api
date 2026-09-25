require('dotenv').config();
const db = require('./config/database');
const svc = require('./services/school/curriculumService');

(async () => {
  console.log('═══ Test the new computed status model ═══');
  console.log('');

  // Find a lesson to test with
  const [rows] = await db.query("SELECT id, title_en, status FROM school_lessons WHERE status = 'published' LIMIT 1");
  if (rows.length === 0) {
    console.log('  no published lessons — need one to test');
    process.exit(0);
  }
  const lesson = rows[0];
  console.log('  Test lesson:', lesson.id, '|', lesson.title_en);
  console.log('');

  // 1. Read current content
  const before = await svc.Lessons.getContent(lesson.id);
  console.log('  ── Before edits ──');
  console.log('   stored status:      ' + before.status);
  console.log('   computed status:    ' + before.computed_status);
  console.log('   draft blocks:       ' + (before.content.blocks?.length || 0));
  console.log('   published blocks:   ' + (before.published_content?.blocks?.length || 0));
  console.log('');

  // 2. Simulate an edit — change draft content
  const edited = {
    version: 1,
    blocks: [
      { id: 'b1', type: 'paragraph', content: [{ type: 'text', text: 'edited draft — ' + Date.now() }] }
    ]
  };
  await svc.Lessons.setContent(lesson.id, edited);
  const after = await svc.Lessons.getContent(lesson.id);
  console.log('  ── After editing draft (not published yet) ──');
  console.log('   stored status:      ' + after.status);
  console.log('   computed status:    ' + after.computed_status + '   ← should be "modified"');
  console.log('   draft blocks:       ' + (after.content.blocks?.length || 0));
  console.log('   published blocks:   ' + (after.published_content?.blocks?.length || 0) + '   ← unchanged (students still see old)');
  console.log('');

  // 3. Publish — copies draft to published
  await svc.Lessons.publish(lesson.id);
  const pub = await svc.Lessons.getContent(lesson.id);
  console.log('  ── After clicking Publish ──');
  console.log('   stored status:      ' + pub.status);
  console.log('   computed status:    ' + pub.computed_status + '   ← should be "published"');
  console.log('   draft blocks:       ' + (pub.content.blocks?.length || 0));
  console.log('   published blocks:   ' + (pub.published_content?.blocks?.length || 0) + '   ← now equal');
  console.log('');

  // 4. Restore original state
  console.log('  ── Restoring original content ──');
  await svc.Lessons.setContent(lesson.id, before.content);
  await svc.Lessons.publish(lesson.id);  // re-sync
  console.log('  ✓ done');

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); console.error(e.stack); process.exit(1); });
