require('dotenv').config();
const svc = require('./services/school/curriculumService');
const db = require('./config/database');

(async () => {
  const [rows] = await db.query("SELECT id FROM school_lessons LIMIT 1");
  const lessonId = rows[0].id;
  console.log('  Using lesson:', lessonId);
  console.log('');

  // Test 1: bad block type
  try {
    await svc.Lessons.setContent(lessonId, {
      version: 1,
      blocks: [{ id: 'b1', type: 'not-a-real-type' }]
    });
    console.log('  ✗ FAIL — bad type accepted');
  } catch (e) {
    console.log('  ✓ rejected bad type:', e.message);
  }

  // Test 2: image without url
  try {
    await svc.Lessons.setContent(lessonId, {
      version: 1,
      blocks: [{ id: 'b1', type: 'custom.image', props: { caption: 'no url' } }]
    });
    console.log('  ✗ FAIL — missing url accepted');
  } catch (e) {
    console.log('  ✓ rejected missing url:', e.message);
  }

  // Test 3: duplicate ids
  try {
    await svc.Lessons.setContent(lessonId, {
      version: 1,
      blocks: [
        { id: 'same', type: 'paragraph', content: [{ type: 'text', text: 'a' }] },
        { id: 'same', type: 'paragraph', content: [{ type: 'text', text: 'b' }] }
      ]
    });
    console.log('  ✗ FAIL — duplicate ids accepted');
  } catch (e) {
    console.log('  ✓ rejected duplicate ids:', e.message);
  }

  // Test 4: valid content should save
  try {
    await svc.Lessons.setContent(lessonId, {
      version: 1,
      blocks: [{ id: 'b1', type: 'paragraph', content: [{ type: 'text', text: 'valid' }] }]
    });
    console.log('  ✓ valid content saved');
    // restore empty
    await svc.Lessons.setContent(lessonId, { version: 1, blocks: [] });
    console.log('  ✓ restored empty');
  } catch (e) {
    console.log('  ✗ FAIL — valid content rejected:', e.message);
  }

  process.exit(0);
})();
