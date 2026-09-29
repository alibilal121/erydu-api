#!/usr/bin/env node
/**
 * Validates school content drafts under content/school/.
 *
 *   node scripts/validate-content.cjs            # checks ./content
 *
 * Lessons are checked with the SAME function the API uses when a lesson is saved
 * (validateLessonContent in services/school/curriculumService.js). That file is read,
 * not modified, so the rules here can never drift from the server's.
 *
 * Layout of content/:
 *   school/<book-id>/book.json              one per book (see content/README.md)
 *   school/<book-id>/STATUS.md              optional progress note
 *   school/<book-id>/lessons/NN-slug.json   { "version":1, "blocks":[...], "layout":{html,css} }
 * <book-id> looks like g05-math-iraq-2024 (kg | gNN | g13plus, then a short name).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const MAX_FILE_BYTES = 500 * 1024;
const BOOK_ID = /^(kg|g\d{2}|g13plus)-[a-z0-9][a-z0-9-]{1,60}$/;
const LESSON_FILE = /^\d{2}-[a-z0-9][a-z0-9-]{0,60}\.json$/;
const RIGHTS_URL = /^https:\/\/github\.com\/alibilal121\/[A-Za-z0-9._-]+\/issues\/\d+$/;
const BOOK_STATUS = ['intake', 'structure', 'drafting', 'qa', 'ready'];
const LANGUAGES = ['ar', 'en', 'ku'];
const LONG_TEXT_WARN = 1200;
// Mirrors the allowlist in the admin/web LessonLayoutRenderer (anything else is silently stripped there).
const SAFE_TAGS = new Set(['div', 'section', 'article', 'header', 'footer', 'main', 'aside', 'nav', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'strong', 'em', 'b', 'i', 'u', 's', 'small', 'code', 'pre', 'blockquote', 'hr', 'br', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'a']);
const SAFE_ATTR = new Set(['class', 'id', 'dir', 'lang', 'title', 'alt', 'href', 'src', 'data-block', 'width', 'height', 'colspan', 'rowspan']);

/** Load the API's own lesson validator without editing or requiring the database. */
function loadBackendValidator() {
  const file = path.join(ROOT, 'services', 'school', 'curriculumService.js');
  const src = fs.readFileSync(file, 'utf8') + '\nmodule.exports.__validateLessonContent = validateLessonContent;';
  const stubs = {
    '../../config/database': {},
    '../../utils/safeColumns': { pickColumns() {}, setClause() {} },
  };
  const req = (id) => (Object.prototype.hasOwnProperty.call(stubs, id) ? stubs[id] : require(id));
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', '__dirname', src)(req, mod, mod.exports, path.dirname(file));
  if (typeof mod.exports.__validateLessonContent !== 'function') throw new Error('validateLessonContent not found in curriculumService.js');
  return mod.exports.__validateLessonContent;
}

/** Extra layout checks the API does not make: the renderer strips these silently. */
function checkLayout(json, shown, errors, warnings) {
  const L = json && json.layout;
  if (!L || typeof L.html !== 'string' || !L.html) return;
  const html = L.html;
  const blockIds = new Set((Array.isArray(json.blocks) ? json.blocks : []).map((b) => b && b.id));
  const placed = new Set();
  for (const m of html.matchAll(/<\s*([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
    const tag = m[1].toLowerCase();
    if (!SAFE_TAGS.has(tag)) errors.push(`${shown}: layout.html uses <${tag}>, which the lesson renderer removes. Allowed tags: ${[...SAFE_TAGS].join(', ')}`);
    for (const a of m[2].matchAll(/\s([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      const name = a[1].toLowerCase();
      if (name === 'style') errors.push(`${shown}: layout.html uses style="..."; put the CSS in layout.css (inline style is removed by the renderer)`);
      else if (!SAFE_ATTR.has(name)) errors.push(`${shown}: layout.html uses the attribute "${name}", which the renderer removes. Allowed: ${[...SAFE_ATTR].join(', ')}`);
      if (name === 'data-block') {
        const id = a[2] || a[3] || a[4] || '';
        placed.add(id);
        if (!blockIds.has(id)) errors.push(`${shown}: layout.html places data-block="${id}" but no block has that id`);
      }
    }
  }
  if (/\{\{/.test(html)) errors.push(`${shown}: layout.html must not contain {{ }} tokens; place blocks with <div data-block="ID"></div>`);
  for (const id of blockIds) if (id && !placed.has(id)) warnings.push(`${shown}: block ${id} is not placed in layout.html, so learners will not see it`);
}

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function checkBook(book, folder) {
  const errors = [];
  if (!book || typeof book !== 'object' || Array.isArray(book)) return ['book.json must be an object'];
  const str = (k) => typeof book[k] === 'string' && book[k].trim().length > 0;
  for (const k of ['book_id', 'title', 'edition', 'subject', 'source']) if (!str(k)) errors.push(`book.json: "${k}" is required (text)`);
  if (str('book_id') && (book.book_id !== folder || !BOOK_ID.test(book.book_id))) errors.push(`book.json: book_id must equal the folder name "${folder}" and look like g05-math-name`);
  if (!(typeof book.grade === 'number' && Number.isInteger(book.grade) && book.grade >= 1 && book.grade <= 12) && !['kg', '13plus'].includes(book.grade)) errors.push('book.json: grade must be 1-12, "kg" or "13plus"');
  if (!LANGUAGES.includes(book.language)) errors.push(`book.json: language must be one of ${LANGUAGES.join(', ')}`);
  if (!Array.isArray(book.lesson_languages) || !book.lesson_languages.length || !book.lesson_languages.every((l) => LANGUAGES.includes(l))) errors.push('book.json: lesson_languages must list the languages of the lessons (ar, en, ku)');
  if (typeof book.rights_statement_issue !== 'string' || !RIGHTS_URL.test(book.rights_statement_issue)) errors.push('book.json: rights_statement_issue must be the link of the tracking issue that holds the owner\'s rights statement');
  if (!BOOK_STATUS.includes(book.status)) errors.push(`book.json: status must be one of ${BOOK_STATUS.join(', ')}`);
  return errors;
}

/** @returns {{errors:string[], warnings:string[], lessons:number, books:number}} */
function validateAll(contentDir = path.join(ROOT, 'content'), validateLesson = loadBackendValidator()) {
  const errors = [];
  const warnings = [];
  let lessons = 0;
  const books = new Set();
  const schoolDir = path.join(contentDir, 'school');
  for (const file of walk(contentDir)) {
    const rel = path.relative(contentDir, file).split(path.sep).join('/');
    const shown = `content/${rel}`;
    const ext = path.extname(file).toLowerCase();
    if (rel === 'README.md') continue;
    if (!['.json', '.md'].includes(ext)) { errors.push(`${shown}: only .json and .md files are allowed in content/ (no PDFs, images or other media)`); continue; }
    const size = fs.statSync(file).size;
    if (size > MAX_FILE_BYTES) { errors.push(`${shown}: file is larger than ${MAX_FILE_BYTES / 1024} KB`); continue; }
    const m = /^school\/([^/]+)\/(.+)$/.exec(rel);
    if (!m) { errors.push(`${shown}: files must live under content/school/<book-id>/`); continue; }
    const [, folder, inner] = m;
    books.add(folder);
    if (!BOOK_ID.test(folder)) errors.push(`${shown}: folder name "${folder}" must look like g05-math-name (kg | gNN | g13plus, then a short name)`);
    if (inner === 'STATUS.md') continue;
    let json;
    if (ext === '.json') {
      try { json = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { errors.push(`${shown}: not valid JSON (${e.message})`); continue; }
    }
    if (inner === 'book.json') { errors.push(...checkBook(json, folder).map((e) => `${shown}: ${e}`)); continue; }
    const lm = /^lessons\/([^/]+)$/.exec(inner);
    if (lm && ext === '.json') {
      if (!LESSON_FILE.test(lm[1])) { errors.push(`${shown}: lesson file names look like 01-fractions-intro.json`); continue; }
      lessons += 1;
      errors.push(...validateLesson(json).map((e) => `${shown}: ${e}`));
      checkLayout(json, shown, errors, warnings);
      for (const b of (json && Array.isArray(json.blocks) ? json.blocks : [])) {
        const text = b && Array.isArray(b.content) && b.content[0] && typeof b.content[0].text === 'string' ? b.content[0].text : '';
        if (text.length > LONG_TEXT_WARN) warnings.push(`${shown}: block ${b.id} has ${text.length} characters of text; long passages may be copied from the book, rewrite in your own words`);
      }
      continue;
    }
    errors.push(`${shown}: unexpected file. Allowed: book.json, STATUS.md and lessons/NN-name.json`);
  }
  if (fs.existsSync(schoolDir)) {
    for (const d of fs.readdirSync(schoolDir, { withFileTypes: true })) {
      if (d.isDirectory() && !fs.existsSync(path.join(schoolDir, d.name, 'book.json'))) errors.push(`content/school/${d.name}: book.json is missing`);
    }
  }
  return { errors, warnings, lessons, books: books.size };
}

module.exports = { validateAll, loadBackendValidator, checkBook };

if (require.main === module) {
  const r = validateAll();
  r.warnings.forEach((w) => console.warn(`warning: ${w}`));
  if (r.errors.length) {
    console.error(`Content check FAILED (${r.errors.length} problem${r.errors.length === 1 ? '' : 's'}):\n - ${r.errors.join('\n - ')}`);
    process.exit(1);
  }
  console.log(`Content check passed: ${r.books} book(s), ${r.lessons} lesson(s).`);
}
