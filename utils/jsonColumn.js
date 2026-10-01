/**
 * Read a JSON column that may arrive as text OR already decoded.
 *
 * MariaDB stores JSON columns as LONGTEXT with a CHECK, and newer mysql2 versions decode them
 * for you, so a column that used to be the string '["a","b"]' now arrives as the array ["a","b"].
 * JSON.parse(array) throws, and code that treats a parse error as "empty" then silently loses
 * data (for example every finished lesson looked "not done"). Use this instead of JSON.parse
 * on database columns: it accepts both forms and returns `fallback` for null or invalid text.
 */
function jsonColumn(value, fallback = null) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    if (value === '') return fallback;
    try { return JSON.parse(value); } catch { return fallback; }
  }
  return value; // already decoded by the driver
}

/** jsonColumn, but always an array (anything else becomes a copy of `fallback`). */
function jsonArrayColumn(value, fallback = []) {
  const v = jsonColumn(value, null);
  return Array.isArray(v) ? v : [...fallback];
}

module.exports = { jsonColumn, jsonArrayColumn };
