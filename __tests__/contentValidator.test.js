const fs = require('fs');
const os = require('os');
const path = require('path');
const { validateAll, loadBackendValidator } = require('../scripts/validate-content.cjs');

const BOOK = { book_id: 'g05-math-test', title: 'T', edition: '1', grade: 5, subject: 'Math', language: 'ar', lesson_languages: ['ar'], source: 's', rights_statement_issue: 'https://github.com/alibilal121/erydu-api/issues/12', status: 'drafting' };
const LESSON = { version: 1, blocks: [{ id: 'b1', type: 'heading', props: { level: 1 }, content: [{ type: 'text', text: 'Hi' }] }] };

function make(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-'));
  for (const [rel, body] of Object.entries(files)) {
    const f = path.join(dir, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body));
  }
  return dir;
}
const run = (files) => validateAll(make(files), loadBackendValidator());
const OK = { 'school/g05-math-test/book.json': BOOK, 'school/g05-math-test/lessons/01-intro.json': LESSON };

test('the real example in the repo passes', () => {
  const r = validateAll();
  expect(r.errors).toEqual([]);
  expect(r.lessons).toBeGreaterThan(0);
});

test('a valid book and lesson pass', () => {
  const r = run(OK);
  expect(r.errors).toEqual([]);
  expect(r).toMatchObject({ books: 1, lessons: 1 });
});

test('uses the API validator: unknown block type, duplicate ids, bad quiz', () => {
  const bad = { blocks: [
    { id: 'a', type: 'custom.nope' },
    { id: 'a', type: 'divider' },
    { id: 'q', type: 'custom.quiz', props: { question: 'x', options: ['1', '2'], answerIndex: 5 } },
  ] };
  const r = run({ ...OK, 'school/g05-math-test/lessons/02-bad.json': bad });
  const text = r.errors.join('\n');
  expect(text).toMatch(/unknown type "custom.nope"/);
  expect(text).toMatch(/duplicate id "a"/);
  expect(text).toMatch(/answerIndex/);
});

test('rejects PDFs, media and files outside content/school/<book>', () => {
  const r = run({ ...OK, 'school/g05-math-test/book.pdf': 'x', 'school/g05-math-test/figure.png': 'x', 'notes.json': '{}' });
  const text = r.errors.join('\n');
  expect(text).toMatch(/book\.pdf: only \.json and \.md/);
  expect(text).toMatch(/figure\.png: only \.json and \.md/);
  expect(text).toMatch(/notes\.json: files must live under content\/school/);
});

test('book.json needs a rights statement link and a matching id', () => {
  const r = run({
    'school/g05-math-test/book.json': { ...BOOK, book_id: 'other', rights_statement_issue: 'https://example.com/x', grade: 13, language: 'fr', status: 'live' },
    'school/g05-math-test/lessons/01-intro.json': LESSON,
  });
  const text = r.errors.join('\n');
  expect(text).toMatch(/book_id must equal the folder name/);
  expect(text).toMatch(/rights_statement_issue/);
  expect(text).toMatch(/grade must be/);
  expect(text).toMatch(/language must be/);
  expect(text).toMatch(/status must be/);
});

test('folder and lesson file names are enforced; a book folder needs book.json', () => {
  const r = run({ 'school/badname/lessons/x.json': LESSON, 'school/g06-solo/STATUS.md': '# s' });
  const text = r.errors.join('\n');
  expect(text).toMatch(/folder name "badname"/);
  expect(text).toMatch(/lesson file names look like/);
  expect(text).toMatch(/g06-solo: book\.json is missing/);
});

describe('layout', () => {
  const withLayout = (html, css = '') => ({ ...OK, 'school/g05-math-test/lessons/01-intro.json': { ...LESSON, layout: { html, css } } });
  test('placeholders must match block ids; unplaced blocks warn', () => {
    const r = run(withLayout('<div data-block="b1"></div><div data-block="zzz"></div>'));
    expect(r.errors.join('\n')).toMatch(/data-block="zzz" but no block has that id/);
    const w = run(withLayout('<p>hello</p>'));
    expect(w.errors).toEqual([]);
    expect(w.warnings.join('\n')).toMatch(/block b1 is not placed/);
  });
  test('inline style, unknown tags and attributes, and {{ }} tokens are errors', () => {
    const r = run(withLayout('<div style="color:red" onclick="x()" data-block="b1"></div><video src="/a"></video>{{blocks:heading}}'));
    const text = r.errors.join('\n');
    expect(text).toMatch(/style="/);
    expect(text).toMatch(/attribute "onclick"/);
    expect(text).toMatch(/<video>/);
    expect(text).toMatch(/\{\{/);
  });
  test('the API safety rules still apply (script, iframe, @import)', () => {
    const r = run(withLayout('<script>1</script><div data-block="b1"></div>', '@import url(x);'));
    const text = r.errors.join('\n');
    expect(text).toMatch(/must not contain <script>/);
    expect(text).toMatch(/must not use @import/);
  });
});

test('very long text blocks only warn', () => {
  const long = { blocks: [{ id: 'p', type: 'paragraph', content: [{ type: 'text', text: 'x'.repeat(1500) }] }] };
  const r = run({ ...OK, 'school/g05-math-test/lessons/02-long.json': long });
  expect(r.errors).toEqual([]);
  expect(r.warnings.join('\n')).toMatch(/1500 characters/);
});
