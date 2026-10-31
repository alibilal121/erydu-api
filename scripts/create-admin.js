#!/usr/bin/env node
/**
 * Create (or promote) an admin account without putting a password in git.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_USERNAME=admin [ADMIN_ROLE=admin] node scripts/create-admin.js
 *
 * Prompts for the password (hidden). Uses the DB_* settings from .env.
 */
require('dotenv').config();
const readline = require('readline');
const { hashPassword } = require('../utils/bcrypt');

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = true;
    rl._writeToOutput = (s) => { if (!rl.stdoutMuted || s.includes(question)) rl.output.write(s); };
    rl.question(question, (answer) => { rl.close(); process.stdout.write('\n'); resolve(answer); });
  });
}

(async () => {
  const email = process.env.ADMIN_EMAIL;
  const username = process.env.ADMIN_USERNAME || 'admin';
  const role = process.env.ADMIN_ROLE || 'admin';
  if (!email) { console.error('Set ADMIN_EMAIL'); process.exit(1); }
  if (!['admin', 'developer'].includes(role)) { console.error('ADMIN_ROLE must be admin or developer'); process.exit(1); }

  const pw = await askHidden('New admin password (min 12 chars): ');
  if (pw.length < 12) { console.error('Password too short'); process.exit(1); }
  if (pw !== await askHidden('Repeat password: ')) { console.error('Passwords do not match'); process.exit(1); }

  const db = require('../config/database');
  const hash = await hashPassword(pw);
  const [[existing]] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    await db.query('UPDATE users SET password_hash = ?, role = ? WHERE id = ?', [hash, role, existing.id]);
    console.log(`Updated user #${existing.id} (${email}) → role ${role}, new password set.`);
  } else {
    const [r] = await db.query(
      'INSERT INTO users (username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, NOW())',
      [username, email, hash, role]
    );
    console.log(`Created ${role} #${r.insertId} (${email}).`);
  }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
