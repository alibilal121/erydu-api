const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {runImport,resolveTargets,loadBundle,currentValidators} = require('../import-lesson.cjs');
const entries = loadBundle();
const validators = currentValidators(path.resolve(__dirname,'../../../../../../'));
const clone = x => JSON.parse(JSON.stringify(x));
const sorted = x => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object'
  ? Object.fromEntries(Object.keys(x).sort().map(k => [k,sorted(x[k])])) : x;
let DatabaseSync;
try { ({DatabaseSync} = require('node:sqlite')); } catch {}

function fixture(failReadback = false) {
  const rows = entries.map((e,i) => ({id:e.id,unit_id:e.unit_id,title_ar:e.title_ar,grade_id:'grade-12',subject_id:'sub-biology',status:'published',content_json:{version:1,blocks:[]},content_json_published:{version:1,blocks:[{id:'old'}]},exercise_block_count:0,has_custom_layout:0}));
  rows.push({...clone(rows[0]),id:'lesson-g12-bio-1-1-13',title_ar:'محتويات غير حية في السايتوبلازم'});
  const state={rows:clone(rows),begin:0,commits:0,rollbacks:0,updates:0,released:0};
  let snapshot;
  const connection={
    async beginTransaction(){snapshot=clone(state.rows);state.begin++;},
    async query(sql,args){
      if(sql.startsWith('SELECT')){
        if(failReadback&&state.updates)throw new Error('simulated readback failure');
        return [sorted(clone(state.rows.filter(r=>args[0].includes(r.id))))];
      }
      state.updates++;
      const row=state.rows.find(r=>r.id===args.at(-1));
      row.content_json=JSON.parse(args[0]);
      if(sql.includes('content_json_published = ?')){
        row.content_json_published=JSON.parse(args[1]);row.status='published';
        row.exercise_block_count=args[2];row.has_custom_layout=args[3];
      }
      return [{affectedRows:1}];
    },
    async commit(){state.commits++;},
    async rollback(){state.rows=clone(snapshot);state.rollbacks++;},
    release(){state.released++;}
  };
  const db={async query(){return [clone(state.rows)];},async getConnection(){return connection;}};
  return {db,state,original:clone(rows)};
}

test('title resolution uses verified live ID and rejects ambiguous/wrong paths',()=>{
  const {original}=fixture();
  assert.equal(resolveTargets(entries,original)[0].target_id,'lesson-g12-bio-1-1-12');
  const wrongId=clone(original);wrongId[0].id='different-id';
  assert.throws(()=>resolveTargets(entries,wrongId),/Unexpected lesson ID/);
  assert.throws(()=>resolveTargets(entries,[...original,clone(original[0])]),/exactly one/);
  original[0].subject_id='sub-physics';
  assert.throws(()=>resolveTargets(entries,original),/curriculum path/);
});

test('read-only preflight validates the bundle without starting a transaction',async()=>{
  const f=fixture();await runImport({db:f.db,entries,...validators,mode:'check',log:()=>{}});
  assert.equal(f.state.begin,0);assert.equal(f.state.updates,0);
  assert.deepEqual(f.state.rows,f.original);
});

test('SQL preflight resolves direct Arabic titles when translations are empty', {skip:!DatabaseSync}, async()=>{
  const sql = new DatabaseSync(':memory:');
  try {
    sql.exec(`CREATE TABLE school_lessons (id TEXT, unit_id TEXT, status TEXT, title_ar TEXT, rank_order INTEGER);
      CREATE TABLE school_units (id TEXT, term_id TEXT);
      CREATE TABLE school_terms (id TEXT, grade_id TEXT, subject_id TEXT);
      CREATE TABLE translations (trans_key TEXT, lang_code TEXT, trans_value TEXT);`);
    sql.prepare('INSERT INTO school_units VALUES (?, ?)').run('unit-g12-bio-1-1','term-biology');
    sql.prepare('INSERT INTO school_terms VALUES (?, ?, ?)').run('term-biology','grade-12','sub-biology');
    for(let i=0;i<entries.length;i++)sql.prepare('INSERT INTO school_lessons VALUES (?, ?, ?, ?, ?)')
      .run(entries[i].id,entries[i].unit_id,'published',entries[i].title_ar,i);
    const db={async query(query,args){return [sql.prepare(query).all(...args)];},
      async getConnection(){throw new Error('Read-only check attempted a write');}};
    const result=await runImport({db,entries,...validators,mode:'check',log:()=>{}});
    assert.deepEqual(result.targets.map(t=>t.target_id),entries.map(e=>e.id));
    // A populated direct lesson title is authoritative over an unrelated legacy translation.
    sql.prepare('INSERT INTO translations VALUES (?, ?, ?)').run('school.lesson.'+entries[0].id+'.title','ar','هيكل الخلية');
    const direct=await runImport({db,entries,...validators,mode:'check',log:()=>{}});
    assert.equal(direct.targets[0].target_id,entries[0].id);
    // The legacy translations path remains available for an empty direct title.
    sql.prepare('UPDATE school_lessons SET title_ar = ? WHERE id = ?').run('',entries[0].id);
    sql.prepare('UPDATE translations SET trans_value = ?').run(entries[0].title_ar);
    const fallback=await runImport({db,entries,...validators,mode:'check',log:()=>{}});
    assert.equal(fallback.targets[0].target_id,entries[0].id);
  } finally { sql.close(); }
});

test('publishing backs up the target, updates snapshots and flags, and preserves the following lesson',async()=>{
  const f=fixture();const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bio-import-test-'));
  try{
    const result=await runImport({db:f.db,entries,...validators,mode:'publish',backupRoot:dir,log:()=>{}});
    assert.deepEqual(JSON.parse(fs.readFileSync(result.backup)).rows,f.original.slice(0,1));
    assert.equal(fs.statSync(result.backup).mode&0o777,0o600);
    assert.deepEqual(f.state.rows.at(-1),f.original.at(-1));
    assert.equal(f.state.commits,1);assert.equal(f.state.released,1);
    for(let i=0;i<entries.length;i++){
      assert.deepEqual(f.state.rows[i].content_json_published,entries[i].content);
      assert.equal(f.state.rows[i].has_custom_layout,1);
      assert.equal(f.state.rows[i].exercise_block_count,0);
    }
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('draft mode preserves published snapshots and status',async()=>{
  const f=fixture();const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bio-import-test-'));
  try{
    await runImport({db:f.db,entries,...validators,mode:'draft',backupRoot:dir,log:()=>{}});
    for(let i=0;i<entries.length;i++){
      assert.deepEqual(f.state.rows[i].content_json,entries[i].content);
      assert.deepEqual(f.state.rows[i].content_json_published,f.original[i].content_json_published);
      assert.equal(f.state.rows[i].status,f.original[i].status);
    }
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('readback failure rolls back the target and preserves the backup',async()=>{
  const f=fixture(true);const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bio-import-test-'));
  try{
    await assert.rejects(runImport({db:f.db,entries,...validators,mode:'publish',backupRoot:dir,log:()=>{}}),/readback failure/);
    assert.equal(f.state.commits,0);assert.equal(f.state.rollbacks,1);assert.equal(f.state.released,1);
    assert.deepEqual(f.state.rows,f.original);assert.equal(fs.readdirSync(dir).length,1);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
