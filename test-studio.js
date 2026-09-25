require('dotenv').config();
const db = require('./config/database');
const svc = require('./services/school/curriculumService');

(async () => {
  try {
    const [rows] = await db.query(
      "SELECT id, title_en FROM school_lessons WHERE status = 'published' LIMIT 1"
    );
    if (rows.length === 0) {
      console.log('  no published lessons to test');
      process.exit(0);
    }
    const lesson = rows[0];
    console.log('  Testing with lesson:', lesson.id, '|', lesson.title_en);

    const c1 = await svc.Lessons.getContent(lesson.id);
    console.log('  getContent → version:', c1.content.version, '| blocks:', c1.content.blocks.length);

    const sample = {
      version: 1,
      blocks: [
        { id: 'b1', type: 'heading', content: [{ type: 'text', text: 'Lesson One' }] },
        { id: 'b2', type: 'text',    content: [{ type: 'text', text: 'Welcome.' }] },
        { id: 'b3', type: 'custom.image', props: { url: '/api/uploads/images/test.png', caption: 'Diagram' } },
      ],
    };
    const saved = await svc.Lessons.setContent(lesson.id, sample);
    console.log('  setContent →', saved);

    const c2 = await svc.Lessons.getContent(lesson.id);
    console.log('  getContent → version:', c2.content.version, '| blocks:', c2.content.blocks.length);
    console.log('  first block type:', c2.content.blocks[0].type);

    await svc.Lessons.setContent(lesson.id, { version: 1, blocks: [] });
    console.log('  ✓ restored to empty');
  } catch (e) {
    console.log('  ERR:', e.message);
    console.log('  stack:', e.stack?.split('\n')[1]);
  }
  process.exit(0);
})();
