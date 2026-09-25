require('dotenv').config();
const path = require('path');
const fs = require('fs');
const file = './services/school/curriculumService.js';
let s = fs.readFileSync(file, 'utf8');
const orig = s;

// Replace the listByStatus method with a smarter version
const oldBlock = `  // List with filters
  listByStatus: async (opts = {}) => {
    const where = [];
    const params = [];
    if (opts.status) { where.push('l.status = ?'); params.push(opts.status); }
    if (opts.unit_id) { where.push('l.unit_id = ?'); params.push(opts.unit_id); }
    if (opts.scheduled_only) { where.push('l.scheduled_publish_at IS NOT NULL'); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [rows] = await db.query(\`
      SELECT l.id, l.title_en, l.title_ar, l.status, l.unit_id,
             l.scheduled_publish_at, l.updated_at,
             CASE WHEN l.content_json IS NULL THEN 0
                  ELSE JSON_LENGTH(l.content_json, '$.blocks')
             END AS blocks
        FROM school_lessons l
        \${whereSql}
        ORDER BY l.updated_at DESC
        LIMIT 500
    \`, params);
    return rows;
  },`;

const newBlock = `  // List with filters.
  // status options:
  //   'draft'      — real drafts (status=draft AND has at least 1 block)
  //   'empty'      — shells (status=draft AND 0 blocks)
  //   'published'  — live
  //   'scheduled'  — draft with scheduled_publish_at set
  //   'in_review'  — workflow state
  //   'approved'   — workflow state
  //   'archived'   — retired
  listByStatus: async (opts = {}) => {
    const where = [];
    const params = [];

    const EMPTY = "(l.content_json IS NULL OR JSON_LENGTH(l.content_json, '$.blocks') IS NULL OR JSON_LENGTH(l.content_json, '$.blocks') = 0)";
    const HAS_CONTENT = "(l.content_json IS NOT NULL AND JSON_LENGTH(l.content_json, '$.blocks') > 0)";

    if (opts.status === 'draft') {
      where.push("l.status = 'draft'");
      where.push(HAS_CONTENT);
      where.push('l.scheduled_publish_at IS NULL');  // scheduled lives in its own filter
    } else if (opts.status === 'empty') {
      where.push("l.status = 'draft'");
      where.push(EMPTY);
    } else if (opts.status === 'scheduled') {
      where.push('l.scheduled_publish_at IS NOT NULL');
    } else if (opts.status) {
      where.push('l.status = ?');
      params.push(opts.status);
    }

    if (opts.unit_id) { where.push('l.unit_id = ?'); params.push(opts.unit_id); }
    if (opts.scheduled_only) { where.push('l.scheduled_publish_at IS NOT NULL'); }

    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [rows] = await db.query(\`
      SELECT l.id, l.title_en, l.title_ar, l.status, l.unit_id,
             l.scheduled_publish_at, l.updated_at,
             CASE WHEN l.content_json IS NULL THEN 0
                  ELSE JSON_LENGTH(l.content_json, '$.blocks')
             END AS blocks,
             CASE
               WHEN l.scheduled_publish_at IS NOT NULL THEN 'scheduled'
               WHEN l.content_json IS NULL THEN 'empty'
               WHEN JSON_LENGTH(l.content_json, '$.blocks') = 0 THEN 'empty'
               WHEN l.status = 'draft' THEN 'draft'
               ELSE l.status
             END AS computed_status
        FROM school_lessons l
        \${whereSql}
        ORDER BY l.updated_at DESC
        LIMIT 500
    \`, params);
    return rows;
  },`;

if (s.includes(oldBlock)) {
  s = s.replace(oldBlock, newBlock);
  fs.writeFileSync(file, s);
  console.log('  ✓ listByStatus upgraded (draft now excludes empty; new "empty" + "scheduled" pseudo-statuses)');
} else if (s.includes('computed_status')) {
  console.log('  · already patched');
} else {
  console.log('  ✗ old block not found — manual fix needed');
  console.log('  Look for: "listByStatus: async (opts"');
}
