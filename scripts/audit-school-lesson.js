#!/usr/bin/env node
/**
 * Audit one school lesson file (content_json: { blocks, layout }) against the platform validator
 * and the quality bar set by the Grade 12 Chemistry gold lesson
 * (docs/agents/specs/examples/chemistry-g12-gold-lesson-1-1-04.json).
 * Read-only. Exit 1 on any FAIL.
 *
 *   node scripts/audit-school-lesson.js path/to/lesson.json
 */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'services', 'school', 'curriculumService.js'), 'utf8');
const validate = new Function(src.slice(src.indexOf('const ALLOWED_BLOCK_TYPES'), src.indexOf('const uuid')) + ';return validateLessonContent;')();
const PLAIN = new Set(['heading', 'paragraph', 'divider', 'custom.image', 'custom.video', 'custom.audio', 'custom.callout']);

function main() {
  const file = process.argv[2];
  const lecture = process.argv.includes('--lecture'); // lecture/reference only: no practice games required
  if (!file) { console.error('usage: node scripts/audit-school-lesson.js <lesson.json>'); process.exit(2); }
  const fails = []; const warns = [];
  let j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.log(`FAIL  not valid JSON: ${e.message}`); process.exit(1); }
  validate(j).forEach((e) => fails.push(`platform validator: ${e}`));
  const blocks = j.blocks || [];
  const types = {}; blocks.forEach((b) => { types[b.type] = (types[b.type] || 0) + 1; });
  const interactive = Object.keys(types).filter((t) => !PLAIN.has(t));
  const L = j.layout || {}; const html = L.html || ''; const css = L.css || '';
  // Quality bar (gold lesson: 19 blocks, 17 interactive types, hero, objectives, closing question)
  if (blocks.length < 12) fails.push(`only ${blocks.length} blocks (bar: at least 12; gold lesson has 19)`);
  if (!lecture && interactive.length < 6) fails.push(`only ${interactive.length} distinct interactive block types (bar: at least 6; gold lesson has 16)`);
  if (!lecture && !blocks.some((b) => b.type === 'custom.callout')) warns.push('no callout block (the gold lesson opens with a hook question)');
  if (!html) fails.push('no layout.html');
  else {
    if (!/<header\b/i.test(html)) warns.push('layout has no header/hero section');
    if (!/<h2\b/i.test(html)) warns.push('layout has no section headings');
    const ph = [...html.matchAll(/data-block="([^"]+)"/g)].map((m) => m[1]); const ids = new Set(blocks.map((b) => b.id));
    ph.filter((i) => !ids.has(i)).forEach((i) => fails.push(`layout places block "${i}" which does not exist`));
    // Scanned/illustrated page assets may be laid out as real <img> tags;
    // corresponding image blocks remain as a fallback if the custom layout fails.
    blocks.filter((b) => !ph.includes(b.id) &&
      !(b.type === 'custom.image' && b.props && b.props.url && html.includes(b.props.url))
    ).forEach((b) => warns.push(`block "${b.id}" (${b.type}) is not placed in the layout`));
  }
  if (!css) fails.push('no layout.css');
  else {
    const rules = css.split('}').map((r) => r.split('{')[0].trim()).filter((s) => s && !s.startsWith('@') && !/^(from|to|\d+%)/.test(s));
    const unscoped = rules.filter((s) => !s.split(',').every((x) => x.trim().startsWith('.lesson-custom-scope')));
    if (unscoped.length) fails.push(`${unscoped.length} CSS rule(s) not scoped to .lesson-custom-scope, e.g. "${unscoped[0].slice(0, 50)}"`);
    if (!/@media/.test(css)) warns.push('no @media rule (mobile layout)');
  }
  console.log(`${file}\n  blocks: ${blocks.length}, interactive types: ${interactive.length} (${interactive.map((t) => t.replace('custom.', '')).join(', ')})\n  layout html: ${html.length} chars, css: ${css.length} chars`);
  fails.forEach((f) => console.log(`FAIL  ${f}`)); warns.forEach((w) => console.log(`WARN  ${w}`));
  console.log(fails.length ? `\nRESULT: FAIL (${fails.length} problems, ${warns.length} warnings)` : `\nRESULT: PASS (${warns.length} warnings)`);
  process.exit(fails.length ? 1 : 0);
}
main();
