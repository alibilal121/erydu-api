jest.mock('../scripts/check-german-a1-import',()=>({preflight:jest.fn()}));
const fs=require('fs'),os=require('os'),path=require('path');
const {preflight}=require('../scripts/check-german-a1-import'),{importDraft}=require('../scripts/import-german-a1-draft');
let dir,conn;
const prepared={course_id:'german-a1',course_labels:{name:'German A1'},rows:{units:[{id:'deu-a1-u01'}],lessons:[],exercises:[],vocabulary:[],guidebooks:[]}};
beforeEach(()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'fr-import-'));conn={beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn(),query:jest.fn(async sql=>sql.startsWith('SELECT')?[[]]:sql.startsWith('SHOW')?[[{schema:'test'}]]:[{affectedRows:1}])};preflight.mockResolvedValue({import_ready:true,counts:{units:1}})});
afterEach(()=>fs.rmSync(dir,{recursive:true,force:true}));
test('new course import is unpublished and records IDs before inserts',async()=>{
 const r=await importDraft({getConnection:async()=>conn},prepared,dir);
 expect(r.published).toBe(false);
 const insert=conn.query.mock.calls.find(([sql])=>sql.startsWith('INSERT INTO courses'));
 expect(insert[1].slice(0,5)).toEqual(['german-a1','German','A1','🇩🇪',0]);
 expect(JSON.parse(fs.readFileSync(path.join(dir,'german-draft-before.json'),'utf8')).inserted_ids.units).toEqual(['deu-a1-u01']);
 expect(conn.query.mock.calls.every(([sql])=>!/(DELETE|user_|progress|attempt)/i.test(sql))).toBe(true);
});
test('existing German course is never overwritten',async()=>{
 conn.query.mockResolvedValue([[{id:'german-a1'}]]);
 await expect(importDraft({getConnection:async()=>conn},prepared,dir)).rejects.toThrow('already exists');
 expect(conn.commit).not.toHaveBeenCalled();expect(conn.rollback).toHaveBeenCalledTimes(1);
});
test('partial insertion is rolled back',async()=>{
 conn.query.mockImplementation(async sql=>{if(sql.startsWith('INSERT INTO units'))throw new Error('failed unit');return sql.startsWith('SELECT')?[[]]:[[{schema:'test'}]]});
 await expect(importDraft({getConnection:async()=>conn},prepared,dir)).rejects.toThrow('failed unit');
 expect(conn.rollback).toHaveBeenCalledTimes(1);expect(conn.commit).not.toHaveBeenCalled();
});
