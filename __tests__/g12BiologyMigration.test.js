'use strict';
const fs = require('fs');
const path = require('path');

const sql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '2026-10-06-g12-biology-mock-exams.sql'), 'utf8').replace(/^--.*$/gm, '');

function items() {
  const out = [];
  const re = /\('(item-g12-bio-[a-z]+-\d\d)', 'mcq', '([^']+)', '(\{.*?\})', ([\d.]+), 'understand'/g;
  let m;
  while ((m = re.exec(sql))) out.push({ id: m[1], code: m[2], payload: JSON.parse(m[3].replace(/''/g, "'")), difficulty: Number(m[4]) });
  return out;
}

describe('2026-10-06 grade-12 biology migration', () => {
  const all = items();

  test('has 50 unique published-ready MCQ items, 10 per skill', () => {
    expect(all).toHaveLength(50);
    expect(new Set(all.map(i => i.id)).size).toBe(50);
    const per = {};
    for (const i of all) per[i.id.split('-')[3]] = (per[i.id.split('-')[3]] || 0) + 1;
    expect(Object.values(per)).toEqual([10, 10, 10, 10, 10]);
  });

  test('every item has English + Arabic text, 4 options and a valid answer', () => {
    for (const i of all) {
      const p = i.payload;
      expect(p.question.en && p.question.ar).toBeTruthy();
      expect(p.explanation.en && p.explanation.ar).toBeTruthy();
      expect(p.options).toHaveLength(4);
      for (const o of p.options) expect(o.en && o.ar).toBeTruthy();
      expect(Number.isInteger(p.correct_index)).toBe(true);
      expect(p.correct_index).toBeGreaterThanOrEqual(0);
      expect(p.correct_index).toBeLessThan(4);
      expect(new Set(p.options.map(o => o.en)).size).toBe(4);
      expect(/[؀-ۿ]/.test(p.question.ar)).toBe(true);
      expect(i.difficulty).toBeGreaterThanOrEqual(1);
      expect(i.difficulty).toBeLessThanOrEqual(5);
    }
  });

  test('the correct answer is not always the same position', () => {
    const counts = [0, 0, 0, 0];
    for (const i of all) counts[i.payload.correct_index]++;
    expect(Math.max(...counts)).toBeLessThan(25);
  });

  test('every blueprint can be filled from the item pool', () => {
    const pool = {};
    for (const i of all) { const k = i.id.split('-')[3]; pool[k] = (pool[k] || 0) + 1; }
    const re = /'bp-(mock-g12-bio-[a-z0-9]+)-([a-z]+)', '[^']+', 'skill-g12-bio-([a-z]+)', (\d+),/g;
    let m, n = 0;
    while ((m = re.exec(sql))) {
      n++;
      expect(m[2]).toBe(m[3]);
      expect(Number(m[4])).toBeLessThanOrEqual(pool[m[2]]);
    }
    expect(n).toBe(10);
  });

  test('is idempotent: every INSERT upserts', () => {
    const inserts = sql.match(/^INSERT INTO/gm).length;
    const upserts = sql.match(/ON DUPLICATE KEY UPDATE/g).length;
    expect(upserts).toBe(inserts);
  });
});
