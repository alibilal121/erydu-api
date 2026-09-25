require('dotenv').config();
const db = require('./config/database');
(async () => {
  const ids = ['lesson-g1-arabic-1-1-2', 'lesson-g1-pe-1-1-1'];
  for (const id of ids) {
    const [r] = await db.query('SELECT content_json FROM school_lessons WHERE id = ?', [id]);
    if (!r.length) { console.log(`\n### ${id} — NOT FOUND`); continue; }
    const c = typeof r[0].content_json === 'string'
      ? JSON.parse(r[0].content_json) : r[0].content_json;
    console.log(`\n### ${id}`);
    console.log('Top-level keys:', Object.keys(c));
    console.log('\nBlocks:');
    (c.blocks || []).forEach(b => {
      console.log(`  ${b.id} (${b.type}):`);
      console.log('    props:', JSON.stringify(b.props));
      if (b.content) console.log('    content:', JSON.stringify(b.content).slice(0, 200));
    });
    if (c.layout) {
      console.log('\nLayout keys:', Object.keys(c.layout));
      console.log('Layout html (first 600):', (c.layout.html || '').slice(0, 600));
      console.log('Layout css (first 400):', (c.layout.css || '').slice(0, 400));
    }
  }
  process.exit(0);
})();
