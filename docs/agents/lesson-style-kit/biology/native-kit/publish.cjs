// Run only for this owner-authorized lesson. API_ROOT supplies existing dependencies/.env.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const apiRoot = process.env.API_ROOT || '/home/eryducom/apps/erydu-api';
const mysql = require(path.join(apiRoot, 'node_modules/mysql2/promise'));
const env = require(path.join(apiRoot, 'node_modules/dotenv')).parse(fs.readFileSync(path.join(apiRoot, '.env')));
const baselineInput = process.argv[3] && JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
if (!baselineInput || !/^lesson-g12-bio-1-2-(0[5-9]|1[0-6])$/.test(baselineInput.id)) throw Error('Inspected authorized target required');
const id = baselineInput.id;
const canonical = x => JSON.stringify(typeof x === 'string' ? JSON.parse(x) : x);
const digest = x => crypto.createHash('sha256').update(x).digest('hex');
(async () => {
  const file = process.argv[2];
  if (!file) throw Error('Usage: node publish.cjs lesson.json [inspected-baseline.json]');
  const raw = fs.readFileSync(file, 'utf8'), lesson = JSON.parse(raw);
  const service = fs.readFileSync(path.join(apiRoot, 'services/school/curriculumService.js'), 'utf8');
  const validate = new Function(service.slice(service.indexOf('const ALLOWED_BLOCK_TYPES'), service.indexOf('const uuid')) + ';return validateLessonContent;')();
  const errors = validate(lesson);
  if (errors.length) throw Error(JSON.stringify(errors));
  if (lesson.blocks.length !== 31) throw Error('Unexpected block count');
  const c = await mysql.createConnection({host: env.DB_HOST, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME});
  try {
    await c.beginTransaction();
    const [rows] = await c.query('SELECT * FROM school_lessons WHERE id=? FOR UPDATE', [id]);
    const row = rows[0];
    if (rows.length !== 1 || row.code !== baselineInput.code || row.title_ar !== baselineInput.title_ar) throw Error('Target mismatch');
    if (canonical(row.content_json) === canonical(lesson) && canonical(row.content_json_published) === canonical(lesson)) {
      await c.rollback(); console.log(JSON.stringify({id, alreadyPublished: true})); return;
    }
    const baseline = process.argv[3] && JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
    if (!baseline) throw Error('Inspected baseline required for first publication');
    for (const field of ['content_json', 'content_json_published']) {
      if (canonical(row[field]) !== canonical(baseline[field])) throw Error('Concurrent lesson edit: ' + field);
    }
    if (row.status !== baseline.status) throw Error('Concurrent status edit');
    const backup = '/home/eryducom/lesson-backups/native-' + row.code + '-' + new Date().toISOString().replace(/[:.]/g, '-');
    fs.mkdirSync(backup, {recursive: true, mode: 0o700});
    fs.writeFileSync(path.join(backup, 'lesson-before.json'), JSON.stringify(row, null, 2), {flag: 'wx', mode: 0o600});
    await c.query('UPDATE school_lessons SET content_json=?,content_json_published=?,status=?,published_at=NOW(),exercise_block_count=13,has_custom_layout=1,estimated_minutes=30,updated_at=NOW() WHERE id=?', [raw, raw, 'published', id]);
    const [after] = await c.query('SELECT content_json,content_json_published,status,exercise_block_count,has_custom_layout FROM school_lessons WHERE id=?', [id]);
    if (canonical(after[0].content_json_published) !== canonical(lesson)) throw Error('Readback mismatch');
    await c.commit();
    console.log(JSON.stringify({id, backup, raw_sha256: digest(raw), canonical_sha256: digest(canonical(lesson)), status: after[0].status, blocks: lesson.blocks.length, graded: after[0].exercise_block_count, layout: after[0].has_custom_layout}));
  } catch (e) { await c.rollback(); throw e; } finally { await c.end(); }
})().catch(e => { console.error(e.code || e.message); process.exit(1); });
