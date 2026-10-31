// Reads seed/school/templates/*.json and upserts into school_template_schemas
const fs = require('fs');
const path = require('path');
const db = require('../config/database');

(async () => {
  const dir = path.join(__dirname, '..', 'seed', 'school', 'templates');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  console.log(`Found ${files.length} template files`);

  for (const f of files) {
    const t = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));

    const schemaJson = {
      schema: t.schema,
      i18n_paths: t.i18n_paths || [],
      description: t.description || '',
    };

    await db.query(`
      INSERT INTO school_template_schemas
        (id, code, name_ar, name_en, genre, schema_json, scoring_json, renderer_key, version, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
      ON DUPLICATE KEY UPDATE
        name_ar = VALUES(name_ar),
        name_en = VALUES(name_en),
        genre = VALUES(genre),
        schema_json = VALUES(schema_json),
        scoring_json = VALUES(scoring_json),
        renderer_key = VALUES(renderer_key),
        version = version + 1
    `, [
      t.code, t.code, t.name_ar, t.name_en, t.genre,
      JSON.stringify(schemaJson), JSON.stringify(t.scoring),
      t.renderer_key,
    ]);
    console.log(`  ✓ ${t.code}`);
  }

  const [rows] = await db.query('SELECT code, genre, renderer_key FROM school_template_schemas ORDER BY code');
  console.log('\nTemplates in DB:');
  console.table(rows);
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
