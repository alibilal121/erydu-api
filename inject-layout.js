require('dotenv').config();
const db = require('./config/database');

const LESSON_ID = 'lesson-g1-arabic-2-1-2';

const HTML = `<div class="lesson-custom-scope">
  <header class="lch-hero">
    <p class="lch-kicker">القسم الأول · Section One</p>
    <div data-block="b1"></div>
    <p class="lch-sub">Grade 1 · Arabic · Term 1</p>
  </header>

  <section class="lch-grid">
    <main class="lch-main">
      <div class="lch-card">
        <div class="lch-label">مقدمة · Introduction</div>
        <div data-block="b2"></div>
      </div>
      <figure class="lch-figure"><div data-block="b3"></div></figure>
    </main>
    <aside class="lch-aside">
      <div class="lch-tip"><div data-block="b4"></div></div>
      <div class="lch-note">
        <h3 class="lch-note-title">💡 تذكير</h3>
        <p class="lch-note-text">عُدّ بصوتٍ عالٍ كل يوم — العقل يتذكّر الأرقام أسرع عند نطقها.</p>
      </div>
    </aside>
  </section>

  <div data-block="b5"></div>

  <footer class="lch-footer"><p>انتهى الدرس · End of lesson</p></footer>
</div>`;

const CSS = `.lesson-custom-scope {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #18181b; line-height: 1.7; max-width: 72rem; margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
}
.lesson-custom-scope .lch-hero {
  padding: 2.5rem 1.75rem; border-radius: 1.25rem;
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 55%, #fef3c7 100%);
  border: 1px solid #a7f3d0; margin-bottom: 2rem; text-align: center;
}
.lesson-custom-scope .lch-kicker {
  font-size: 0.7rem; font-weight: 800; letter-spacing: 0.14em;
  text-transform: uppercase; color: #047857; margin: 0 0 0.75rem;
}
.lesson-custom-scope .lch-hero h1 {
  font-size: 2.25rem; font-weight: 800; margin: 0; color: #064e3b;
}
.lesson-custom-scope .lch-sub {
  margin: 0.85rem 0 0; color: #065f46; font-size: 0.95rem;
}
.lesson-custom-scope .lch-grid {
  display: grid; grid-template-columns: 2fr 1fr;
  gap: 1.5rem; align-items: start;
}
.lesson-custom-scope .lch-main,
.lesson-custom-scope .lch-aside {
  display: flex; flex-direction: column; gap: 1.25rem; min-width: 0;
}
.lesson-custom-scope .lch-card,
.lesson-custom-scope .lch-tip,
.lesson-custom-scope .lch-note {
  background: #fff; border: 1px solid #e4e4e7; border-radius: 1rem;
  padding: 1.25rem;
}
.lesson-custom-scope .lch-label {
  font-size: 0.7rem; font-weight: 800; letter-spacing: 0.12em;
  text-transform: uppercase; color: #71717a; margin-bottom: 0.75rem;
}
.lesson-custom-scope .lch-figure {
  margin: 0; border-radius: 1rem; overflow: hidden;
  border: 1px solid #e4e4e7; background: #fafafa;
}
.lesson-custom-scope .lch-figure img { display: block; width: 100%; height: auto; }
.lesson-custom-scope .lch-tip { background: #fffbeb; border-color: #fde68a; }
.lesson-custom-scope .lch-note { background: #fefce8; border-color: #fde68a; }
.lesson-custom-scope .lch-note-title {
  margin: 0 0 0.5rem; font-size: 0.95rem; font-weight: 800; color: #78350f;
}
.lesson-custom-scope .lch-note-text {
  margin: 0; font-size: 0.9rem; line-height: 1.65; color: #713f12;
}
.lesson-custom-scope hr {
  border: 0; border-top: 2px dashed #d4d4d8; margin: 2.5rem 0 1.5rem;
}
.lesson-custom-scope .lch-footer {
  padding-top: 1.5rem; font-size: 0.85rem; color: #71717a;
  text-align: center;
}
@media (max-width: 768px) {
  .lesson-custom-scope .lch-grid { grid-template-columns: 1fr; }
  .lesson-custom-scope .lch-hero h1 { font-size: 1.6rem; }
}`;

(async () => {
  const [rows] = await db.query(
    'SELECT content_json FROM school_lessons WHERE id = ?',
    [LESSON_ID]
  );
  if (!rows.length) {
    console.log('  lesson not found');
    process.exit(1);
  }
  const content = typeof rows[0].content_json === 'string'
    ? JSON.parse(rows[0].content_json)
    : rows[0].content_json;

  content.layout = { html: HTML, css: CSS };
  const json = JSON.stringify(content);

  await db.query(
    'UPDATE school_lessons SET content_json = ?, content_json_published = ?, has_custom_layout = 1, updated_at = NOW() WHERE id = ?',
    [json, json, LESSON_ID]
  );

  const [check] = await db.query(
    'SELECT JSON_LENGTH(content_json, \'$.layout.html\') AS h, JSON_LENGTH(content_json, \'$.layout.css\') AS c FROM school_lessons WHERE id = ?',
    [LESSON_ID]
  );
  console.log('  ✓ injected');
  console.log('  html: ' + check[0].h + ' chars');
  console.log('  css:  ' + check[0].c + ' chars');
  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
