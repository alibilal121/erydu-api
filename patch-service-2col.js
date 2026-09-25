require('dotenv').config();
const fs = require('fs');
const file = './services/school/curriculumService.js';
let s = fs.readFileSync(file, 'utf8');
const orig = s;

// ── Add computeStatus helper right after the require block ──
if (!s.includes('function computeLessonStatus')) {
  const helper = `

// ── Computed lesson status (draft / modified / published / archived) ──
// Matches Strapi's 3-state model:
//   draft       — never published (or unpublished with no snapshot)
//   modified    — has a published version, draft differs → pending changes
//   published   — snapshot matches draft
//   archived    — retired
function computeLessonStatus(row) {
  if (row.status === 'archived') return 'archived';
  if (row.status === 'draft') return 'draft';
  if (row.status === 'published') {
    const draft = row.content_json || '';
    const live  = row.content_json_published || '';
    // No snapshot yet → treat as draft (shouldn't happen after migration)
    if (!live) return 'draft';
    if (draft !== live) return 'modified';
    return 'published';
  }
  return row.status;
}
`;
  // Insert after the last require
  const lines = s.split('\n');
  let insertAt = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith('const ') && lines[i].includes('require(')) insertAt = i + 1;
  }
  lines.splice(insertAt, 0, helper);
  s = lines.join('\n');
  console.log('  ✓ computeLessonStatus helper added');
}

// ── Replace getContent to return both versions + computed status ──
const oldGetContent = `  getContent: async (id) => {
    const [rows] = await db.query(
      'SELECT id, content_json, status FROM school_lessons WHERE id = ?',
      [id]
    );
    if (!rows.length) return null;
    const row = rows[0];
    let parsed = null;
    if (row.content_json) {
      try {
        parsed = typeof row.content_json === 'string'
          ? JSON.parse(row.content_json)
          : row.content_json;
      } catch (e) {
        parsed = { version: 1, blocks: [], __error: 'invalid json: ' + e.message };
      }
    }
    return {
      lesson_id: row.id,
      status: row.status,
      content: parsed || { version: 1, blocks: [] },
    };
  },`;

const newGetContent = `  getContent: async (id) => {
    const [rows] = await db.query(
      'SELECT id, content_json, content_json_published, status, published_at FROM school_lessons WHERE id = ?',
      [id]
    );
    if (!rows.length) return null;
    const row = rows[0];

    const parse = (raw) => {
      if (!raw) return null;
      try {
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) {
        return { version: 1, blocks: [], __error: 'invalid json: ' + e.message };
      }
    };

    return {
      lesson_id: row.id,
      status: row.status,                                // stored status
      computed_status: computeLessonStatus(row),         // draft / modified / published / archived
      published_at: row.published_at,
      content: parse(row.content_json) || { version: 1, blocks: [] },          // draft (what you edit)
      published_content: parse(row.content_json_published),                    // live (what students see)
    };
  },`;

if (s.includes(oldGetContent)) {
  s = s.replace(oldGetContent, newGetContent);
  console.log('  ✓ getContent returns both versions + computed_status');
} else if (s.includes('computed_status: computeLessonStatus')) {
  console.log('  · getContent already patched');
} else {
  console.log('  ✗ getContent pattern not found');
}

// ── Replace publish to copy draft → published ──
const oldPublish = `  publish: async (id) => {
    const [r] = await db.query(
      "UPDATE school_lessons SET status = 'published', updated_at = NOW() WHERE id = ?",
      [id]
    );
    return r.affectedRows > 0;
  },`;

const newPublish = `  publish: async (id) => {
    // Copy the draft content into the live slot, mark as published
    const [r] = await db.query(\`
      UPDATE school_lessons
         SET content_json_published = content_json,
             status = 'published',
             published_at = NOW(),
             updated_at = NOW()
       WHERE id = ?
    \`, [id]);
    return r.affectedRows > 0;
  },`;

if (s.includes(oldPublish)) {
  s = s.replace(oldPublish, newPublish);
  console.log('  ✓ publish copies draft → published');
} else if (s.includes('content_json_published = content_json')) {
  console.log('  · publish already patched');
} else {
  console.log('  ✗ publish pattern not found');
}

// ── Replace unpublish — just flip status, keep snapshot ──
const oldUnpublish = `  unpublish: async (id) => {
    const [r] = await db.query(
      "UPDATE school_lessons SET status = 'draft', updated_at = NOW() WHERE id = ?",
      [id]
    );
    return r.affectedRows > 0;
  },`;

const newUnpublish = `  unpublish: async (id) => {
    // Unpublish keeps the snapshot (so we can restore), just flips status
    const [r] = await db.query(\`
      UPDATE school_lessons
         SET status = 'draft',
             updated_at = NOW()
       WHERE id = ?
    \`, [id]);
    return r.affectedRows > 0;
  },`;

if (s.includes(oldUnpublish)) {
  s = s.replace(oldUnpublish, newUnpublish);
  console.log('  ✓ unpublish keeps snapshot');
} else if (s.includes('Unpublish keeps the snapshot')) {
  console.log('  · unpublish already patched');
} else {
  console.log('  · unpublish pattern not matched (may be OK)');
}

// ── Replace listByStatus to remove "empty" concept, use computed status ──
const oldListByStatus = `  listByStatus: async (opts = {}) => {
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

const newListByStatus = `  listByStatus: async (opts = {}) => {
    const where = [];
    const params = [];

    // Filter by stored status, but computed_status is what UI shows
    if (opts.status === 'draft') {
      where.push("l.status = 'draft'");
      where.push('l.scheduled_publish_at IS NULL');
    } else if (opts.status === 'modified') {
      // Published but has pending draft changes
      where.push("l.status = 'published'");
      where.push('l.content_json_published IS NOT NULL');
      where.push('(l.content_json IS NULL OR l.content_json != l.content_json_published)');
    } else if (opts.status === 'published') {
      where.push("l.status = 'published'");
      where.push('l.content_json_published IS NOT NULL');
      where.push('(l.content_json IS NULL OR l.content_json = l.content_json_published)');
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
             l.scheduled_publish_at, l.published_at, l.updated_at,
             CASE WHEN l.content_json IS NULL THEN 0
                  ELSE JSON_LENGTH(l.content_json, '$.blocks')
             END AS blocks,
             CASE
               WHEN l.status = 'archived' THEN 'archived'
               WHEN l.scheduled_publish_at IS NOT NULL THEN 'scheduled'
               WHEN l.status = 'draft' THEN 'draft'
               WHEN l.content_json_published IS NULL THEN 'draft'
               WHEN l.content_json IS NULL OR l.content_json != l.content_json_published THEN 'modified'
               ELSE 'published'
             END AS computed_status
        FROM school_lessons l
        \${whereSql}
        ORDER BY l.updated_at DESC
        LIMIT 500
    \`, params);
    return rows;
  },`;

if (s.includes(oldListByStatus)) {
  s = s.replace(oldListByStatus, newListByStatus);
  console.log('  ✓ listByStatus now uses computed_status (draft / modified / published / scheduled)');
} else if (s.includes("'modified'")) {
  console.log('  · listByStatus already patched');
} else {
  console.log('  ✗ listByStatus pattern not found');
}

fs.writeFileSync(file, s);
console.log('  ─── written ───');
