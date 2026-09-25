require('dotenv').config();
const db = require('./config/database');
(async () => {
  const [r] = await db.query(`
    SELECT id, unit_id, status, title_en,
           JSON_LENGTH(JSON_EXTRACT(content_json, '$.blocks')) AS blocks,
           CHAR_LENGTH(JSON_UNQUOTE(JSON_EXTRACT(content_json, '$.layout.html'))) AS html_chars,
           CHAR_LENGTH(JSON_UNQUOTE(JSON_EXTRACT(content_json, '$.layout.css'))) AS css_chars
    FROM school_lessons
    WHERE unit_id LIKE 'unit-g1-%'
    ORDER BY created_at DESC
    LIMIT 10
  `);
  console.log(JSON.stringify(r, null, 2));
  process.exit(0);
})();
