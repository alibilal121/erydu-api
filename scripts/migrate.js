#!/usr/bin/env node
/**
 * Database migrations: applies migrations/*.sql in filename order and
 * records each one in `schema_migrations`, so every file runs once.
 *
 *   npm run migrate                 apply pending files
 *   npm run migrate -- --status     list applied / pending, change nothing
 *   npm run migrate -- --baseline   mark ONLY 000_baseline_schema.sql as applied
 *                                   (once, on a database that already has the
 *                                   production schema); then run npm run migrate
 *
 * Connection: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (.env).
 * New migration: add migrations/YYYY-MM-DD-short-name.sql. Files sort after
 * 000_baseline_schema.sql. Files in migrations/legacy/ are never run.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const DIR = path.join(__dirname, '..', 'migrations');
const BASELINE = '000_baseline_schema.sql';
const args = new Set(process.argv.slice(2));

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4_unicode_ci',
    multipleStatements: true,
  });
  try {
    await conn.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      filename VARCHAR(255) NOT NULL PRIMARY KEY,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort();
    const [rows] = await conn.query('SELECT filename FROM schema_migrations');
    const done = new Set(rows.map((r) => r.filename));
    const pending = files.filter((f) => !done.has(f));

    if (args.has('--status')) {
      for (const f of files) console.log(`${done.has(f) ? 'applied' : 'PENDING'}  ${f}`);
      return;
    }

    if (args.has('--baseline')) {
      // Only the baseline itself describes a database that already exists.
      // Files added after it (new tables/columns) must still RUN, so they
      // are never marked here.
      if (!pending.includes(BASELINE)) return console.log('Baseline already recorded.');
      await conn.query('INSERT INTO schema_migrations (filename) VALUES (?)', [BASELINE]);
      console.log(`marked as applied (not run): ${BASELINE}`);
      const rest = pending.filter((f) => f !== BASELINE);
      if (rest.length) console.log(`still pending (run "npm run migrate"): ${rest.join(', ')}`);
      return;
    }

    if (!pending.length) return console.log('Database is up to date.');
    for (const f of pending) {
      const sql = fs.readFileSync(path.join(DIR, f), 'utf8');
      process.stdout.write(`applying ${f} ... `);
      // DDL auto-commits in MySQL, so a failed file can be half-applied:
      // stop at the first error and fix forward with a new file.
      await conn.query(sql);
      await conn.query('INSERT INTO schema_migrations (filename) VALUES (?)', [f]);
      console.log('ok');
    }
  } finally {
    await conn.end();
  }
}

main().catch((e) => {
  console.error(`\nMigration failed: ${e.code || ''} ${e.message}`);
  process.exit(1);
});
