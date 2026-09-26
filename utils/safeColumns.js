/**
 * Column names can't be bound as SQL parameters. Code that builds
 * `UPDATE t SET ${col} = ?` from request keys must pass them through here:
 * only real columns of the table (read from the schema, cached) survive,
 * minus bookkeeping columns and any the caller excludes. Names come back
 * backtick-quoted-safe (they are real identifiers from information_schema).
 */
const db = require('../config/database');

const PROTECTED = new Set(['id', 'created_at', 'updated_at', 'created_by']);
const cache = new Map();

async function tableColumns(table) {
  if (!cache.has(table)) {
    const [rows] = await db.query(
      `SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`, [table]
    );
    cache.set(table, new Set(rows.map((r) => r.c)));
  }
  return cache.get(table);
}

/** Keys of `data` that are writable columns of `table`, in input order. */
async function pickColumns(table, data, exclude = []) {
  const cols = await tableColumns(table);
  const skip = new Set(exclude);
  return Object.keys(data || {}).filter((k) => cols.has(k) && !PROTECTED.has(k) && !skip.has(k));
}

/** "`a` = ?, `b` = ?" for the given (already picked) columns. */
const setClause = (cols) => cols.map((c) => '`' + c + '` = ?').join(', ');

module.exports = { pickColumns, setClause, tableColumns, _cache: cache };
