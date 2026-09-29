const { jsonColumn, jsonArrayColumn } = require('../utils/jsonColumn');

test('text and already-decoded values both work', () => {
  expect(jsonArrayColumn('["a","b"]')).toEqual(['a', 'b']);
  expect(jsonArrayColumn(['a', 'b'])).toEqual(['a', 'b']); // what newer mysql2 returns for a MariaDB JSON column
  expect(jsonColumn('{"x":1}')).toEqual({ x: 1 });
  expect(jsonColumn({ x: 1 })).toEqual({ x: 1 });
});

test('null, empty and broken values fall back instead of throwing', () => {
  expect(jsonArrayColumn(null)).toEqual([]);
  expect(jsonArrayColumn(undefined)).toEqual([]);
  expect(jsonArrayColumn('')).toEqual([]);
  expect(jsonArrayColumn('not json')).toEqual([]);
  expect(jsonArrayColumn('{"a":1}')).toEqual([]); // valid JSON but not a list
  expect(jsonArrayColumn(5)).toEqual([]);
  expect(jsonColumn('nope', 'x')).toBe('x');
});

test('the fallback list is never shared between calls', () => {
  const a = jsonArrayColumn(null);
  a.push('x');
  expect(jsonArrayColumn(null)).toEqual([]);
});

test('the old code path really lost data: JSON.parse of a decoded list throws', () => {
  expect(() => JSON.parse(['hsk1-u01-l1'])).toThrow();
});
