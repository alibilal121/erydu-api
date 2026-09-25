require('dotenv').config();
const db = require('./config/database');

(async () => {
  console.log('═══ 1. Status values currently in the table ═══');
  const [statuses] = await db.query(`
    SELECT status, COUNT(*) AS n FROM school_lessons GROUP BY status ORDER BY n DESC
  `);
  statuses.forEach(r => console.log('  ' + r.status.padEnd(14), r.n, 'lessons'));
  console.log('');

  console.log('═══ 2. Full lesson list with status + content ═══');
  const [lessons] = await db.query(`
    SELECT
      l.id, l.title_en, l.status,
      l.updated_at,
      CASE WHEN l.content_json IS NULL THEN 0
           ELSE JSON_LENGTH(l.content_json, '$.blocks')
      END AS blocks,
      u.title_en AS unit_title,
      t.grade_id,
      t.subject_id
    FROM school_lessons l
    LEFT JOIN school_units u ON u.id = l.unit_id
    LEFT JOIN school_terms t ON t.id = u.term_id
    ORDER BY l.updated_at DESC
  `);
  console.log('  id                            status      blocks  grade    subject         updated');
  console.log('  ' + '─'.repeat(100));
  lessons.forEach(l => {
    console.log('  ' +
      (l.id || '').padEnd(30) +
      (l.status || '').padEnd(12) +
      String(l.blocks).padEnd(8) +
      (l.grade_id || '—').padEnd(9) +
      (l.subject_id || '—').padEnd(16) +
      (l.updated_at ? new Date(l.updated_at).toISOString().slice(0, 16).replace('T', ' ') : '—')
    );
  });
  console.log('');

  console.log('═══ 3. Schema check — is there a "last_edited_by" or similar? ═══');
  const [cols] = await db.query('SHOW COLUMNS FROM school_lessons');
  const interesting = ['status', 'updated_at', 'created_at', 'content_json', 'scheduled_release', 'published_at', 'author_id', 'last_edited_by'];
  cols.forEach(c => {
    if (interesting.includes(c.Field)) {
      console.log('  ' + c.Field.padEnd(20) + '| ' + c.Type + ' | ' + (c.Default || 'NULL') + (c.Null === 'YES' ? ' (nullable)' : ''));
    }
  });

  console.log('');
  console.log('═══ 4. What does the studio toggle currently do? ═══');
  console.log('  • "Save" button → PUT /content (saves blocks, does NOT change status)');
  console.log('  • "Publish" button → POST /publish (sets status=published)');
  console.log('  • "Unpublish" button → POST /unpublish (sets status=draft)');
  console.log('  → No UI to see "in_review" / "approved" states');
  console.log('  → No filter "show me all my drafts"');
  console.log('  → No auto-save');
  console.log('  → No "scheduled publish" support (even though column exists)');

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
