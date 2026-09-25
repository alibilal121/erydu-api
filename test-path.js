require('dotenv').config();
const svc = require('./services/school/curriculumService');
(async () => {
  const p = await svc.Lessons.getPath('lesson-g1-math-1-1-1');
  console.log(JSON.stringify(p, null, 2));
  process.exit(0);
})();
