'use strict';
const fs=require('fs'),os=require('os'),path=require('path');
const {repair,inspect,run,IDS}=require('../migrations/2026-10-04-spanish-word-order');
const target=(id=[...IDS][0])=>({id,type:'sentence-builder',options:JSON.stringify(['Hola','buenos','días']),correct_answer:'Hola, buenos días.'});
const fixture=()=>[...[...IDS].map(target),...Array.from({length:456},(_,i)=>({id:'other-'+i,type:'multiple-choice',options:'["sí","no"]',correct_answer:'sí'}))];

describe('Spanish mobile construction compatibility',()=>{
 test('canonical punctuation produces exactly the unchanged answer',()=>{const change=repair(target());expect(change.correct_answer).toBe('Hola, buenos días.');expect(JSON.parse(change.after_options).sort()).toEqual(['Hola,','buenos','días.'].sort());expect(change.after_type).toBe('word-order');expect(change.before_type).toBe('sentence-builder');});
 test('duplicate grammatical tokens survive',()=>{const row={...target(),options:['Voy','a','ir','a','casa'],correct_answer:'Voy a ir a casa.'};expect(JSON.parse(repair(row).after_options).filter(t=>t==='a')).toHaveLength(2);});
 test('questions and corrected email tiles retain authored content',()=>{const row={...target(),options:['Mi','correo','es','ana@example.com.'],correct_answer:'Mi correo es ana@example.com.'};expect(repair(row).correct_answer).toBe(row.correct_answer);expect(repair({...target(),options:['Cómo','te','llamas'],correct_answer:'¿Cómo te llamas?'})).not.toBeNull();});
 test('wrong semantics, missing tiles or malformed answers fail closed',()=>{expect(()=>repair({...target(),options:['Hola','buenos','noches']})).toThrow('meaning guard');expect(()=>repair({...target(),correct_answer:'Hola,  buenos días.'})).toThrow('segmentation');expect(()=>repair({...target(),options:null})).toThrow('tile format');});
 test('unlisted IDs and already supported types are untouched',()=>{expect(repair({...target(),id:'other-id'})).toBeNull();expect(repair({...target(),type:'word-order'})).toBeNull();});
 test('exact 504-row inventory yields 48 repairs',()=>{expect(inspect(fixture())).toHaveLength(48);});
 test('missing/duplicate inventory or unexpected types stop the repair',()=>{const rows=fixture();expect(()=>inspect(rows.slice(1))).toThrow('size/IDs');expect(()=>inspect([rows[0],...rows.slice(0,503)])).toThrow('size/IDs');expect(()=>inspect(rows.map((r,i)=>i===0?{...r,type:'match'}:r))).toThrow('type');expect(()=>inspect(rows.map((r,i)=>i===49?{...r,type:'sentence-builder'}:r))).toThrow('Unlisted');});
 test('all converted rows make a replay a no-op',()=>{expect(inspect(fixture().map(r=>({...r,type:IDS.has(r.id)?'word-order':r.type})))).toEqual([]);});
});

describe('guarded transaction and rollback',()=>{
 let dir,rows,conn,db;
 beforeEach(()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-word-order-test-'));rows=fixture();conn={beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn(),query:jest.fn(async(sql,values)=>{if(sql.startsWith('SELECT'))return[rows];expect(fs.existsSync(path.join(dir,'spanish-word-order-before.json'))).toBe(true);const [type,options,id]=values;const row=rows.find(r=>r.id===id);row.type=type;row.options=options;return[{affectedRows:1}];})};db={getConnection:async()=>conn};});
 afterEach(()=>fs.rmSync(dir,{recursive:true,force:true}));
 test('dry run writes nothing and releases the connection',async()=>{expect((await run(db)).changed).toBe(48);expect(conn.beginTransaction).not.toHaveBeenCalled();expect(conn.query).toHaveBeenCalledTimes(1);expect(fs.readdirSync(dir)).toEqual([]);expect(conn.release).toHaveBeenCalled();});
 test('backs up first, applies 48 rows, replays zero and restores exactly',async()=>{const before=JSON.stringify(rows);expect((await run(db,'--apply',dir)).changed).toBe(48);expect(conn.commit).toHaveBeenCalledTimes(1);expect((await run(db,'--apply',dir)).changed).toBe(0);expect((await run(db,'--restore',dir)).changed).toBe(48);expect(JSON.stringify(rows)).toBe(before);});
 test('missing backup directory prevents updates',async()=>{await expect(run(db,'--apply',path.join(dir,'absent'))).rejects.toThrow();expect(conn.rollback).toHaveBeenCalled();expect(conn.query).toHaveBeenCalledTimes(1);});
 test('existing backup cannot be overwritten',async()=>{fs.writeFileSync(path.join(dir,'spanish-word-order-before.json'),'original');await expect(run(db,'--apply',dir)).rejects.toThrow();expect(fs.readFileSync(path.join(dir,'spanish-word-order-before.json'),'utf8')).toBe('original');expect(conn.rollback).toHaveBeenCalled();});
 test('restore refuses changes made since the deployment',async()=>{await run(db,'--apply',dir);rows[0].correct_answer='different';await expect(run(db,'--restore',dir)).rejects.toThrow('Concurrent change');expect(conn.rollback).toHaveBeenCalled();});
});
