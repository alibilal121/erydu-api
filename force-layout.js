require('dotenv').config();
const db = require('./config/database');

const LESSON_ID = 'lesson-g1-arabic-2-1-2';

const HTML = `<div class="lesson-custom-scope">
  <header class="lch-hero">
    <p class="lch-kicker">Test Layout · اختبار</p>
    <h1 style="margin:0.5rem 0 0;font-size:2.5rem;color:#064e3b;font-weight:800;">🎨 Custom Layout Works!</h1>
    <p class="lch-sub">If you see this yellow/green banner instead of the block list, the layout system is live.</p>
  </header>
</div>`;

const CSS = `.lesson-custom-scope {
  font-family: system-ui, sans-serif;
  max-width: 64rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}
.lesson-custom-scope .lch-hero {
  padding: 3rem 2rem;
  border-radius: 1.25rem;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 55%, #d1fae5 100%);
  border: 2px solid #10b981;
  text-align: center;
  box-shadow: 0 10px 30px rgba(16, 185, 129, 0.15);
}
.lesson-custom-scope .lch-kicker {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #065f46;
}
.lesson-custom-scope .lch-sub {
  margin: 0.85rem 0 0;
  color: #78350f;
  font-size: 1rem;
}`;

(async () => {
  const [rows] = await db.query('SELECT content_json FROM school_lessons WHERE id = ?', [LESSON_ID]);
  if (!rows.length) { console.log('  not found'); process.exit(1); }

  let content;
  try {
    content = typeof rows[0].content_json === 'string'
      ? JSON.parse(rows[0].content_json)
      : rows[0].content_json;
  } catch (e) { content = { version: 1, blocks: [] }; }

  content.layout = { html: HTML, css: CSS };
  const json = JSON.stringify(content);

  await db.query(
    'UPDATE school_lessons SET content_json = ?, content_json_published = ?, has_custom_layout = 1, updated_at = NOW() WHERE id = ?',
    [json, json, LESSON_ID]
  );

  const [chk] = await db.query(
    "SELECT JSON_LENGTH(content_json, '$.layout.html') AS h, JSON_LENGTH(content_json, '$.layout.css') AS c FROM school_lessons WHERE id = ?",
    [LESSON_ID]
  );
  console.log('  ✓ injected');
  console.log('    html: ' + chk[0].h + ' chars');
  console.log('    css:  ' + chk[0].c + ' chars');
  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
