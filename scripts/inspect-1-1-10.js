require('dotenv').config();
const db = require('../config/database');
const fs = require('fs');
const path = require('path');

(async () => {
  const [r] = await db.query(
    "SELECT id, title_ar, summary_ar, content_json_published FROM school_lessons WHERE id='lesson-g12-bio-1-1-10'"
  );
  if (!r.length) { console.error('not found'); process.exit(1); }

  const row = r[0];
  const p = JSON.parse(row.content_json_published);

  const outDir = '/path/to/local/workspace/chem-1-1-02-dump';
  fs.mkdirSync(outDir, { recursive: true });

  // Save full payload pretty-printed
  fs.writeFileSync(path.join(outDir, 'bio-1-1-10-full.json'), JSON.stringify(p, null, 2));

  // Save HTML and CSS separately
  const html = p.layout?.html || '';
  const css = p.layout?.css || '';
  fs.writeFileSync(path.join(outDir, 'bio-1-1-10.html'), html);
  fs.writeFileSync(path.join(outDir, 'bio-1-1-10.css'), css);

  console.log('=======================================================');
  console.log('  LESSON: ' + row.id);
  console.log('  Title: ' + row.title_ar);
  console.log('  Page:  ' + row.summary_ar);
  console.log('=======================================================');
  console.log('');
  console.log('Payload size:      ' + ((row.content_json_published.length)/1024).toFixed(1) + ' KB');
  console.log('HTML size:         ' + ((html.length)/1024).toFixed(1) + ' KB  (' + html.length + ' chars)');
  console.log('CSS size:          ' + ((css.length)/1024).toFixed(1) + ' KB  (' + css.length + ' chars)');
  console.log('Blocks:            ' + (p.blocks?.length || 0));
  console.log('');
  console.log('BLOCK LIST:');
  console.log('  ' + '-'.repeat(75));
  (p.blocks || []).forEach((b, i) => {
    const props = b.props || {};
    const summary = props.text || props.question || props.prompt || '';
    console.log('  ' + String(i+1).padStart(2) + '. [' + b.type.padEnd(20) + '] id=' + (b.id||'').padEnd(18) + ' ' + summary.slice(0, 60));
  });
  console.log('');

  // ── Section breakdown in HTML ─────────────────────────────
  console.log('HTML SECTIONS (class="..."):');
  console.log('  ' + '-'.repeat(75));
  const sectionRe = /<(?:header|section|div|footer)[^>]*class=["']([^"']+)["'][^>]*>/g;
  let m;
  const seen = new Set();
  while ((m = sectionRe.exec(html)) !== null) {
    const cls = m[1];
    if (!seen.has(cls) && cls.length < 80) {
      seen.add(cls);
      console.log('  ' + cls);
    }
  }
  console.log('');

  // ── Look for video/interactive keywords ──────────────────
  console.log('SPECIAL SECTIONS IN THIS LESSON:');
  console.log('  ' + '-'.repeat(75));
  const keywords = ['video', 'فيديو', 'interactive', 'تفاعل', 'مراحل', 'stage', 'play', 'controls', 'playback', 'scrubber', 'timeline'];
  for (const kw of keywords) {
    const inHtml = html.toLowerCase().indexOf(kw.toLowerCase()) >= 0;
    const inCss = css.toLowerCase().indexOf(kw.toLowerCase()) >= 0;
    if (inHtml || inCss) {
      console.log('  ' + kw.padEnd(15) + ' html:' + (inHtml?'Y':'.') + '  css:' + (inCss?'Y':'.'));
    }
  }
  console.log('');

  console.log('=======================================================');
  console.log('  Files written to: ' + outDir);
  console.log('  - bio-1-1-10-full.json  (full payload, pretty)');
  console.log('  - bio-1-1-10.html       (HTML only)');
  console.log('  - bio-1-1-10.css        (CSS only)');
  console.log('=======================================================');
  console.log('');
  console.log('Next: open the HTML file, find the video/tadpole sections,');
  console.log('      then we reverse-engineer the pattern.');
  process.exit(0);
})().catch(e => { console.error('ERR:', e.message); process.exit(1); });
