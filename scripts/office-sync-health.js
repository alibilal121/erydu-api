#!/usr/bin/env node
/**
 * Agent Office desk lamps: counts 🔴/🟠/🟡 per feature section (F1..F15) in
 * docs/agents/FEATURES.md and sends them to the API.
 *   OFFICE_HEALTH_URL=https://realtime.erydu.com/api/internal/agent-office/health \
 *   OFFICE_TOKEN=… node scripts/office-sync-health.js [--dry]
 */
const fs = require('fs');
const path = require('path');
const md = fs.readFileSync(path.join(__dirname, '..', 'docs', 'agents', 'FEATURES.md'), 'utf8');
const rows = [];
for (const part of md.split(/^## (?=F\d{1,2}[:\s])/m).slice(1)) {
  const feature = (/^(F\d{1,2})/.exec(part) || [])[1];
  if (!feature) continue;
  const lines = part.split('\n').filter((l) => /^\s*- /.test(l) && !/✅|\*fixed/i.test(l));
  const count = (ch) => lines.filter((l) => l.includes(ch)).length;
  rows.push({ feature, red: count('🔴'), orange: count('🟠'), yellow: count('🟡') });
}
console.table(rows);
if (process.argv.includes('--dry')) process.exit(0);
const url = process.env.OFFICE_HEALTH_URL; const token = process.env.OFFICE_TOKEN;
if (!url || !token) { console.error('Set OFFICE_HEALTH_URL and OFFICE_TOKEN (or use --dry)'); process.exit(1); }
fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-office-token': token }, body: JSON.stringify(rows) })
  .then((r) => { console.log('health sync →', r.status); process.exit(r.ok ? 0 : 1); })
  .catch((e) => { console.error(e.message); process.exit(1); });
