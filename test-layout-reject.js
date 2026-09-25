require('dotenv').config();
const svc = require('./services/school/curriculumService');
(async () => {
  try {
    await svc.Lessons.setContent('nonexistent-test', {
      version: 1,
      blocks: [],
      layout: { html: '<script>alert(1)</script>', css: '' },
    });
    console.log('  ✗ script was accepted (bad)');
  } catch (e) {
    console.log('  ✓ rejected:', e.message);
  }
  process.exit(0);
})();
