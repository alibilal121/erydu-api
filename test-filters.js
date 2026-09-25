require('dotenv').config();
const svc = require('./services/school/curriculumService');
(async () => {
  const filters = ['draft', 'empty', 'scheduled', 'published'];
  console.log('  Filter      Matches');
  console.log('  ─────────────────────────');
  for (const f of filters) {
    const rows = await svc.Lessons.listByStatus({ status: f });
    console.log('  ' + f.padEnd(12) + rows.length);
  }
  process.exit(0);
})();
