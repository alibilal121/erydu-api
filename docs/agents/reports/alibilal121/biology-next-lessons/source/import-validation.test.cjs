const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {runImport,resolveTargets,loadBundle,currentValidators} = require('../import-lessons.cjs');
const entries = loadBundle();
const validators = currentValidators(path.resolve(__dirname,'../../../../../../'));
const clone = x => JSON.parse(JSON.stringify(x));
const sorted = x => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object'
  ? Object.fromEntries(Object.keys(x).sort().map(k => [k,sorted(x[k])])) : x;

function fixture(failSecond = false) {
  const rows = entries.map((e,i) => ({id:e.id,unit_id:e.unit_id,title_ar:e.title_ar,grade_id:'grade-12',subject_id:'sub-biology',status:'published',content_json:{version:1,blocks:[]},content_json_published:{version:1,blocks:[{id:'old'}]},exercise_block_count:0,has_custom_layout:0}));
  const state={rows:clone(rows),begin:0,commits:0,rollbacks:0,updates:0,released:0};
  let snapshot;
  const connection={
    async beginTransaction(){snapshot=clone(state.rows);state.begin++;},
    async query(sql,args){
      if(sql.startsWith('SELECT'))return [sorted(clone(state.rows))];
      state.updates++;
      if(failSecond&&state.updates===2)throw new Error('simulated second update failure');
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
  const {original}=fixture();original[0].id='existing-cytoskeleton-id';
  assert.equal(resolveTargets(entries,original)[0].target_id,'existing-cytoskeleton-id');
  assert.throws(()=>resolveTargets(entries,[...original,clone(original[0])]),/exactly one/);
  original[0].subject_id='sub-physics';
  assert.throws(()=>resolveTargets(entries,original),/curriculum path/);
});

test('read-only preflight validates the bundle without starting a transaction',async()=>{
  const f=fixture();await runImport({db:f.db,entries,...validators,mode:'check',log:()=>{}});
  assert.equal(f.state.begin,0);assert.equal(f.state.updates,0);
  assert.deepEqual(f.state.rows,f.original);
});

test('publishing backs up both rows and updates both snapshots and cached flags',async()=>{
  const f=fixture();const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bio-import-test-'));
  try{
    const result=await runImport({db:f.db,entries,...validators,mode:'publish',backupRoot:dir,log:()=>{}});
    assert.deepEqual(JSON.parse(fs.readFileSync(result.backup)).rows,f.original);
    assert.equal(fs.statSync(result.backup).mode&0o777,0o600);
    assert.equal(f.state.commits,1);assert.equal(f.state.released,1);
    for(let i=0;i<entries.length;i++){
      assert.deepEqual(f.state.rows[i].content_json_published,entries[i].content);
      assert.equal(f.state.rows[i].has_custom_layout,1);
      assert.equal(f.state.rows[i].exercise_block_count,6);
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

test('failure on second lesson rolls back the first and preserves the backup',async()=>{
  const f=fixture(true);const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bio-import-test-'));
  try{
    await assert.rejects(runImport({db:f.db,entries,...validators,mode:'publish',backupRoot:dir,log:()=>{}}),/second update failure/);
    assert.equal(f.state.commits,0);assert.equal(f.state.rollbacks,1);assert.equal(f.state.released,1);
    assert.deepEqual(f.state.rows,f.original);assert.equal(fs.readdirSync(dir).length,1);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
