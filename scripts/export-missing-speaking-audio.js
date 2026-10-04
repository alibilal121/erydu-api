#!/usr/bin/env node
// Read-only: export missing speaking recordings; never updates course or learner data.
const fs = require('fs');
const path = require('path');
const apiRoot = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const output = process.argv[3];
if (!output) { console.error('Usage: node export-missing-speaking-audio.js <api-root> <output.json>'); process.exit(2); }
const db = require(path.join(apiRoot, 'config/database'));
(async () => {
  const [rows] = await db.query(`SELECT e.id,e.correct_answer,e.metadata,c.id AS course_id
    FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id
    JOIN courses c ON c.id=u.course_id
    WHERE c.id IN ('english-essentials','spanish-explorer') AND e.type IN ('speaking','speak')
      AND (e.audio_url IS NULL OR e.audio_url='')
    ORDER BY c.id,u.order_number,l.order_number,e.id`);
  const items = [];
  for (const row of rows) {
    if (typeof row.correct_answer !== 'string' || !row.correct_answer.trim())
      throw new Error('Speaking target missing or not a string');
    let metadata = row.metadata;
    if (typeof metadata === 'string') metadata = JSON.parse(metadata);
    const locale = row.course_id === 'spanish-explorer' ? 'es-ES' : metadata && metadata.lang;
    if (!['en-US','en-GB','es-ES'].includes(locale)) throw new Error('Unresolved target locale');
    for (const variant of [{name:'normal',rate:1.0},{name:'slow',rate:0.8}])
      items.push({id:row.id+'-'+variant.name,exercise_id:row.id,course_id:row.course_id,
        text:row.correct_answer.trim(),locale,rate:variant.rate,native_review:'not_verified'});
  }
  const queue = {purpose:'staging_only',source:'Read-only existing speaking correct_answer targets',
    created_at:new Date().toISOString(),exercise_count:rows.length,items};
  fs.writeFileSync(output,JSON.stringify(queue,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({missing_exercises:rows.length,normal_and_slow_requests:items.length,
    locale_counts:items.reduce((a,r)=>(a[r.locale]=(a[r.locale]||0)+1,a),{})}));
})().catch(() => { console.error('Export stopped; database details withheld'); process.exitCode=1; })
  .finally(() => db.end());
