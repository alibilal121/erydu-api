#!/usr/bin/env node
// Builds a school lesson JSON in the owner's model style (Biology ch1-10) from a content spec.
//   node scripts/school/build-lesson.js spec.json out.json
// The agent supplies the BOOK TEXT (verbatim) in the spec; this script only arranges it (layout, CSS, block ids).
// CSS comes from docs/agents/specs/examples/biology-g12-ch1-10-features-model-lesson.json, reduced to the rules the lesson uses.
// Then run: node scripts/audit-school-lesson.js out.json   and   node scripts/school/check-lesson-coverage.js --source pages.txt --lesson out.json
const fs = require('fs');
const path = require('path');
const MODEL = path.join(__dirname, '..', '..', 'docs', 'agents', 'specs', 'examples', 'biology-g12-ch1-10-features-model-lesson.json');
const [specFile, outFile] = process.argv.slice(2);
if (!specFile || !outFile) { console.error('usage: build-lesson.js spec.json out.json'); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fail = (m) => { console.error('SPEC ERROR: ' + m); process.exit(1); };
for (const k of ['title', 'chapter_label', 'pages', 'minutes', 'sections', 'practice']) if (!spec[k]) fail('missing ' + k);
if (!Array.isArray(spec.sections) || !spec.sections.length) fail('sections is empty');

const blocks = [];
const slot = (id) => `<div class="ph-slot"><div data-block="${id}"></div></div>`;
const KIND = { info: 'info', definition: 'info', warning: 'warning', note: 'warning', tip: 'tip' };
let html = `<div class="ph-lesson ph-ar">\n  <header class="ph-hero">\n    <div class="ph-badge">${esc(spec.chapter_label)}</div>\n    <h1 class="ph-title">${esc(spec.title)}</h1>\n`;
if (spec.subtitle) html += `    <p class="ph-sub">${esc(spec.subtitle)}</p>\n`;
const activities = spec.practice.length;
html += `    <div class="ph-meta"><span>${esc(spec.minutes)} دقيقة</span><span>ص ${esc(spec.pages)}</span><span>${activities} نشاطًا</span></div>\n  </header>\n`;
if (spec.objectives && spec.objectives.length) {
  html += `  <section class="ph-objectives"><h2 class="ph-eyebrow">${esc(spec.objectives_title || 'الأهداف')}</h2>\n    <ul class="ph-obj">${spec.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></section>\n`;
}
spec.sections.forEach((s, si) => {
  if (!s.title || !Array.isArray(s.blocks) || !s.blocks.length) fail(`section ${si + 1} needs title and blocks`);
  html += `  <section class="ph-sec"><div class="ph-sec-head"><span class="ph-num">${String(si + 1).padStart(2, '0')}</span><h2 class="ph-h2">${esc(s.title)}</h2></div></section>\n  `;
  s.blocks.forEach((b, bi) => {
    const id = `s${si + 1}_${bi + 1}`;
    if (b.kind === 'figure') { // a book figure: caption + its printed labels, no picture (redraw is a separate step)
      if (!b.caption) fail(`${id} figure needs caption`);
      html += `<figure class="ph-fig"${b.alt ? ` aria-label="${esc(b.alt)}"` : ''}>${b.labels && b.labels.length ? `<ol class="ph-fig-labels">${b.labels.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}<figcaption>${esc(b.caption)}</figcaption></figure>`;
      return;
    }
    if (!b.text) fail(`${id} has no text`);
    if (b.kind === 'heading') blocks.push({ id, type: 'heading', props: { level: b.level || 3 }, content: [{ type: 'text', text: b.text }] });
    else if (!b.kind || b.kind === 'paragraph') blocks.push({ id, type: 'paragraph', content: [{ text: b.text }] });
    else if (KIND[b.kind]) blocks.push({ id, type: 'custom.callout', props: { kind: KIND[b.kind], text: b.text } });
    else fail(`${id}: unknown kind ${b.kind}`);
    html += slot(id);
  });
  html += '\n';
});
html += `  <section class="ph-practice"><b>${esc(spec.practice_title || 'اختبر نفسك')}</b></section>\n  `;
const counters = {};
spec.practice.forEach((p) => {
  if (!p.type || !p.props) fail('each practice item needs type and props');
  const t = p.type.replace(/^custom\./, '');
  counters[t] = (counters[t] || 0) + 1;
  const id = `${t}_${counters[t]}`;
  blocks.push({ id, type: 'custom.' + t, props: p.props });
  html += slot(id);
});
html += `\n  <footer class="ph-closing"><b>${esc(spec.closing_title || 'أحسنت! أنهيت درس ' + spec.title)}</b>${spec.next_title ? `<span>الدرس التالي: ${esc(spec.next_title)}</span>` : ''}</footer>\n</div>`;

// --- CSS: keep only the rules of the model whose classes appear in this lesson ---
const model = JSON.parse(fs.readFileSync(MODEL, 'utf8'));
const used = new Set((html.match(/class="[^"]+"/g) || []).flatMap((c) => c.slice(7, -1).split(/\s+/)));
function splitRules(css) { // top-level rules incl. @media/@keyframes blocks
  const out = []; let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') { depth--; if (depth === 0) { out.push(css.slice(start, i + 1).trim()); start = i + 1; } }
  }
  return out.filter(Boolean);
}
function keep(selectorText) {
  return selectorText.split(',').some((sel) => {
    const cls = (sel.match(/\.[A-Za-z_][\w-]*/g) || []).map((c) => c.slice(1)).filter((c) => c !== 'lesson-custom-scope');
    return cls.every((c) => used.has(c));
  });
}
function filterBlock(rule) {
  const open = rule.indexOf('{');
  const head = rule.slice(0, open).trim();
  if (head.startsWith('@media')) {
    const inner = splitRules(rule.slice(open + 1, rule.lastIndexOf('}'))).filter((r) => keep(r.slice(0, r.indexOf('{')))).join('\n');
    return inner ? `${head}{${inner}}` : '';
  }
  if (head.startsWith('@keyframes')) return rule; // filtered below by use
  return keep(head) ? rule : '';
}
let kept = splitRules(model.layout.css).map(filterBlock).filter(Boolean);
const body = kept.filter((r) => !r.startsWith('@keyframes')).join('\n');
kept = kept.filter((r) => !r.startsWith('@keyframes') || body.includes(r.slice(11, r.indexOf('{')).trim()));
const FIG_CSS = '.lesson-custom-scope .ph-fig{margin:1rem 0;padding:1rem;border:1px solid var(--line);border-radius:1.2rem;background:var(--card)}.lesson-custom-scope .ph-fig-labels{margin:0 0 .6rem;padding:0 1.2rem 0 0;display:grid;gap:.15rem;font-size:.95rem;color:var(--muted)}.lesson-custom-scope .ph-fig figcaption{font-weight:700;color:var(--teald)}';
const css = kept.join('\n') + (html.includes('ph-fig') ? '\n' + FIG_CSS : '');

const lesson = { version: 1, blocks, layout: { html, css } };
fs.writeFileSync(outFile, JSON.stringify(lesson));
console.log(`wrote ${outFile}: ${blocks.length} blocks, html ${html.length} chars, css ${css.length} chars (model css ${model.layout.css.length})`);
