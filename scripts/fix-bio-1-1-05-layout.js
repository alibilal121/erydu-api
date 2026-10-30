require('dotenv').config();
const db = require('../config/database');

(async () => {
  const id = 'lesson-g12-bio-1-1-05';
  const [rows] = await db.query(
    'SELECT content_json_published FROM school_lessons WHERE id = ?',
    [id]
  );
  const data = JSON.parse(rows[0].content_json_published);
  let css = data.layout.css;

  // Remove any previous fix
  css = css.replace(/\/\*\s*LAYOUT FIX[\s\S]*?LAYOUT FIX \*\//g, '');

  // Append explicit grid placement for .feature children
  const fix = `
/* LAYOUT FIX — explicit grid placement inside .feature */
.lesson-custom-scope .bio-prokaryote .feature>.f-visual{grid-row:1;grid-column:1;align-self:start}
.lesson-custom-scope .bio-prokaryote .feature>.f-title{grid-row:1;grid-column:2;align-self:center;margin:0}
.lesson-custom-scope .bio-prokaryote .feature>[data-block]{grid-row:2;grid-column:1/-1;margin-top:.75rem;min-width:0}
/* LAYOUT FIX */`;

  css = css + fix;
  data.layout.css = css;
  if (data.i18n && data.i18n.ar && data.i18n.ar.layout) {
    data.i18n.ar.layout.css = css;
  }

  const payload = JSON.stringify(data);
  await db.query(
    'UPDATE school_lessons SET content_json_published=?, content_json=? WHERE id=?',
    [payload, payload, id]
  );
  console.log('✓ Layout fix applied to', id);
  console.log('✓ Payload size:', (payload.length / 1024).toFixed(1), 'KB');
  process.exit(0);
})().catch(e => { console.error('✗ FAILED:', e.message); process.exit(1); });
