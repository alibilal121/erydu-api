#!/usr/bin/env node
// Verbatim + completeness check for a school lesson against the book text.
//   node scripts/school/check-lesson-coverage.js --source pages.txt --lesson lesson.json
// pages.txt = the book text of the lesson's pages, one item per paragraph/line group, separated by BLANK lines
// (items = paragraphs, list items, table rows, formulas, box text, captions; an agent copies them from the PDF).
// Reports: (1) source items missing from the lesson, (2) lesson text blocks that are not in the source (outside text),
// (3) counts. Practice blocks (quiz, games...) are not text blocks and are listed only as a count.
// Matching ignores only whitespace differences; every letter, diacritic and digit must be identical.
const fs = require('fs');
const a = process.argv.slice(2);
const opt = (n) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : null; };
const srcFile = opt('source'), lessonFile = opt('lesson');
if (!srcFile || !lessonFile) { console.error('usage: --source pages.txt --lesson lesson.json'); process.exit(2); }
const norm = (s) => String(s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
const items = fs.readFileSync(srcFile, 'utf8').split(/\n\s*\n/).map(norm).filter(Boolean);
const lesson = JSON.parse(fs.readFileSync(lessonFile, 'utf8'));
const textBlocks = lesson.blocks.filter((b) => b.type === 'paragraph' || b.type === 'custom.callout' || b.type === 'heading')
  .map((b) => ({ id: b.id, text: norm(b.type === 'custom.callout' ? b.props.text : (b.content || []).map((c) => c.text || '').join('')) }));
const html = (lesson.layout && lesson.layout.html) || '';
const layoutText = norm(html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'));
const lessonText = norm(textBlocks.map((b) => b.text).join(' ') + ' ' + layoutText);
const missing = items.filter((it) => !lessonText.includes(it));
const sourceJoined = items.join(' ');
const outside = textBlocks.filter((b) => !sourceJoined.includes(b.text));
// cinematic player: subtitles and script lines in the layout must also be book text
const subs = [...html.matchAll(/<(?:p class="cs\d+"|li)>([^<]*)<\/(?:p|li)>/g)].map((m) => norm(m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')));
const sourceAll = items.join(' ');
const subsOutside = subs.filter((t) => t && !sourceAll.includes(t));
const practice = lesson.blocks.filter((b) => !['paragraph', 'custom.callout', 'heading'].includes(b.type)).length;
console.log(`source items: ${items.length}; found in lesson: ${items.length - missing.length}; text blocks: ${textBlocks.length}; practice blocks: ${practice}`);
missing.forEach((m) => console.log('MISSING FROM LESSON: ' + m.slice(0, 100)));
outside.forEach((b) => console.log(`NOT IN SOURCE (outside text): [${b.id}] ${b.text.slice(0, 100)}`));
subsOutside.forEach((t) => console.log('SUBTITLE NOT IN SOURCE: ' + t.slice(0, 100)));
const ok = !missing.length && !outside.length && !subsOutside.length;
console.log(ok ? 'RESULT: COVERAGE OK' : 'RESULT: COVERAGE FAIL');
process.exit(ok ? 0 : 1);
