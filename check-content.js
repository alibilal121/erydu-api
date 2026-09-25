require('dotenv').config();
const db = require('./config/database');
(async () => {
  const [rows] = await db.query(
    "SELECT id, title_en, content_json FROM school_lessons WHERE content_json IS NOT NULL AND content_json != '' LIMIT 3"
  );
  if (rows.length === 0) {
    console.log('  No lessons have content_json yet');
  } else {
    rows.forEach(r => {
      console.log('──', r.id, '|', r.title_en, '──');
      try {
        const j = typeof r.content_json === 'string' ? JSON.parse(r.content_json) : r.content_json;
        console.log(JSON.stringify(j, null, 2).slice(0, 800));
      } catch(e) {
        console.log('  raw:', String(r.content_json).slice(0, 300));
      }
      console.log('');
    });
  }
  process.exit(0);
})();
