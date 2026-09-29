const { validate, buildContent, mapProgressRow } = require('../scripts/seed-hsk1');
const { CANONICAL } = require('../scripts/data/hsk1');

test('HSK1 data covers the official 150-word list exactly once', () => {
  expect(validate()).toEqual([]);
  const c = buildContent();
  expect(c.vocabulary.map((v) => v.word).sort()).toEqual([...CANONICAL].sort());
});

test('every exercise is tagged with vocab it practises and ids are unique', () => {
  const { exercises, lessons } = buildContent();
  expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
  expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
  for (const e of exercises) expect(e.metadata.vocab_ids.length).toBeGreaterThan(0);
  // matching uses the flat [left, right, ...] format
  for (const e of exercises.filter((x) => x.type === 'match')) expect(e.options.length % 2).toBe(0);
});

test('content is deterministic between dry run and apply', () => {
  expect(JSON.stringify(buildContent())).toBe(JSON.stringify(buildContent()));
});

describe('mapProgressRow', () => {
  const oldLessons = ['lesson-1-1', 'lesson-1-6', 'lesson-2-1'];
  const oldUnits = ['chinese-unit-1'];

  test('maps completed old lessons, drops unmapped ones, never grants checkpoints', () => {
    const r = mapProgressRow({
      completed_lessons: JSON.stringify(['lesson-1-1', 'lesson-1-6', 'lesson-2-1', 'other-course-l1']),
      completed_units: JSON.stringify(['chinese-unit-1', 'spanish-unit-1']),
      current_unit_id: 'chinese-unit-1', current_lesson_id: 'lesson-1-6',
    }, oldLessons, oldUnits);
    expect(JSON.parse(r.completed_lessons)).toEqual(['other-course-l1', 'hsk1-u01-l1', 'hsk1-u01-l2']);
    expect(JSON.parse(r.completed_units)).toEqual(['spanish-unit-1']);
    expect(r.current_lesson_id).toBe('hsk1-u01-l1');
    expect(r.current_unit_id).toBe('hsk1-u01');
    expect(r.granted.some((id) => id.endsWith('-cp'))).toBe(false);
    expect(r.changed).toBe(true);
  });

  test('untouched learners are left alone', () => {
    const r = mapProgressRow({
      completed_lessons: '["spanish-l1"]', completed_units: '[]',
      current_unit_id: 'spanish-u1', current_lesson_id: 'spanish-l1',
    }, oldLessons, oldUnits);
    expect(r.changed).toBe(false);
  });
});

// exercises.type is an ENUM. A value outside it is stored as '' (non-strict MySQL) and the app then
// shows the question as a plain multiple-choice list. Every type the seed writes must be in the ENUM.
test('every exercise type the seed writes exists in the exercises.type ENUM', () => {
  const fs = require('fs');
  const path = require('path');
  const sql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '000_baseline_schema.sql'), 'utf8');
  const table = /CREATE TABLE `exercises` \(([\s\S]*?)\n\) ENGINE/.exec(sql);
  expect(table).toBeTruthy();
  const enumLine = /`type` enum\(([^)]*)\)/.exec(table[1]);
  expect(enumLine).toBeTruthy();
  const allowed = new Set([...enumLine[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
  const { exercises } = buildContent();
  const bad = [...new Set(exercises.map((e) => e.type))].filter((t) => !allowed.has(t));
  expect(bad).toEqual([]);
});

test('every matching set has 3-5 pairs and no two identical cards on either side', () => {
  const sets = buildContent().exercises.filter((e) => e.type === 'match');
  expect(sets.length).toBeGreaterThan(0);
  for (const e of sets) {
    const left = e.options.filter((_, i) => i % 2 === 0);
    const right = e.options.filter((_, i) => i % 2 === 1);
    expect({ id: e.id, pairs: left.length >= 3 && left.length <= 5 }).toEqual({ id: e.id, pairs: true });
    expect({ id: e.id, distinctLeft: new Set(left).size === left.length }).toEqual({ id: e.id, distinctLeft: true });
    expect({ id: e.id, distinctRight: new Set(right).size === right.length }).toEqual({ id: e.id, distinctRight: true });
  }
});
