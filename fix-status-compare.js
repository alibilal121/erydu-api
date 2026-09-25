require('dotenv').config();
const fs = require('fs');
const file = './services/school/curriculumService.js';
let s = fs.readFileSync(file, 'utf8');
const orig = s;

// Replace computeLessonStatus with a version that normalizes both sides
const oldFn = `function computeLessonStatus(row) {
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
}`;

const newFn = `function computeLessonStatus(row) {
  if (row.status === 'archived') return 'archived';
  if (row.status === 'draft') return 'draft';
  if (row.status === 'published') {
    // Normalize both to comparable strings — the driver can return
    // either an object or a string depending on the column and version.
    const norm = (v) => {
      if (v == null) return '';
      if (typeof v === 'string') {
        // Already a string — canonicalize by parsing + re-stringifying
        try { return JSON.stringify(JSON.parse(v)); } catch { return v; }
      }
      try { return JSON.stringify(v); } catch { return String(v); }
    };
    const draft = norm(row.content_json);
    const live  = norm(row.content_json_published);
    if (!live) return 'draft';
    if (draft !== live) return 'modified';
    return 'published';
  }
  return row.status;
}`;

if (s.includes(oldFn)) {
  s = s.replace(oldFn, newFn);
  fs.writeFileSync(file, s);
  console.log('  ✓ computeLessonStatus normalizes both sides');
} else if (s.includes('Already a string — canonicalize')) {
  console.log('  · already fixed');
} else {
  console.log('  ✗ could not find the old function — inspect manually');
}

// Also patch the listByStatus CASE to normalize. Simplest: cast both to CHAR
const oldCase = `WHEN l.content_json_published IS NULL THEN 'draft'
               WHEN l.content_json IS NULL OR l.content_json != l.content_json_published THEN 'modified'`;

const newCase = `WHEN l.content_json_published IS NULL THEN 'draft'
               WHEN l.content_json IS NULL THEN 'draft'
               WHEN LENGTH(l.content_json) != LENGTH(l.content_json_published) THEN 'modified'
               WHEN l.content_json != l.content_json_published THEN 'modified'`;

if (s.includes(oldCase)) {
  s = s.replace(oldCase, newCase);
  fs.writeFileSync(file, s);
  console.log('  ✓ listByStatus CASE adds a length check first (fast reject + string compare)');
}
