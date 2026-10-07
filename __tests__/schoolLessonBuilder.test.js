const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const root = path.join(__dirname, '..');
const ex = path.join(root, 'scripts', 'school', 'example');
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-')), 'lesson.json');
const node = (args) => spawnSync('node', args, { cwd: root, encoding: 'utf8' });

test('example spec builds a lesson that passes the audit and the coverage check', () => {
  execFileSync('node', ['scripts/school/build-lesson.js', path.join(ex, 'spec.json'), out], { cwd: root });
  expect(node(['scripts/audit-school-lesson.js', out]).stdout).toMatch(/RESULT: PASS/);
  const cov = node(['scripts/school/check-lesson-coverage.js', '--source', path.join(ex, 'pages.txt'), '--lesson', out]);
  expect(cov.status).toBe(0);
  expect(cov.stdout).toMatch(/COVERAGE OK/);
});

test('coverage check fails when a source paragraph is missing or text is added', () => {
  execFileSync('node', ['scripts/school/build-lesson.js', path.join(ex, 'spec.json'), out], { cwd: root });
  const dir = path.dirname(out);
  const src = path.join(dir, 'pages.txt');
  fs.writeFileSync(src, fs.readFileSync(path.join(ex, 'pages.txt'), 'utf8') + '\nفقرة من الكتاب غير موجودة في الدرس.\n');
  expect(node(['scripts/school/check-lesson-coverage.js', '--source', src, '--lesson', out]).stdout).toMatch(/MISSING FROM LESSON/);
  const l = JSON.parse(fs.readFileSync(out, 'utf8'));
  l.blocks.find((b) => b.type === 'paragraph').content[0].text += ' زيادة من خارج الكتاب';
  fs.writeFileSync(out, JSON.stringify(l));
  expect(node(['scripts/school/check-lesson-coverage.js', '--source', path.join(ex, 'pages.txt'), '--lesson', out]).stdout).toMatch(/NOT IN SOURCE/);
});
