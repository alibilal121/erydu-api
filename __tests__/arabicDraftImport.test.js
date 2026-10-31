jest.mock('../scripts/check-arabic-a1-import',()=>({preflight:jest.fn()}));
const fs=require('fs'),os=require('os'),path=require('path');
const {preflight}=require('../scripts/check-arabic-a1-import');
const {importDraft}=require('../scripts/import-arabic-a1-draft');
let dir,conn,db;
const prepared={course_id:'arabic-foundations',course_labels:{name:'Arabic A1'},rows:{units:[{id:'ara-a1-u01'}],lessons:[],exercises:[],vocabulary:[],guidebooks:[]}};
beforeEach(()=>{
 dir=fs.mkdtempSync(path.join(os.tmpdir(),'tur-import-test-'));
 conn={beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn(),query:jest.fn(async sql=>sql.startsWith('SELECT')?[[{id:'arabic-foundations',name:'Arabic Journey',is_published:1}]]:[{affectedRows:1}])};
 db={getConnection:async()=>conn};
 preflight.mockResolvedValue({import_ready:true,counts:{units:1}});
});
afterEach(()=>fs.rmSync(dir,{recursive:true,force:true}));
test('records rollback IDs and original course before insertion; never publishes or modifies progress',async()=>{
 const report=await importDraft(db,prepared,dir);
 expect(report.published).toBe(false);
 const backup=JSON.parse(fs.readFileSync(report.backup,'utf8'));
 expect(backup.course.is_published).toBe(1);expect(backup.inserted_ids.units).toEqual(['ara-a1-u01']);
 expect(conn.commit).toHaveBeenCalledTimes(1);
 expect(conn.query.mock.calls.some(([sql])=>sql.includes('is_published=0'))).toBe(true);
 expect(conn.query.mock.calls.every(([sql])=>!/(DELETE|user_|progress|attempt)/i.test(sql))).toBe(true);
});
test('conflict blocks all inserts and rolls back',async()=>{
 preflight.mockResolvedValue({import_ready:false});
 await expect(importDraft(db,prepared,dir)).rejects.toThrow('Preflight blocks');
 expect(conn.rollback).toHaveBeenCalledTimes(1);expect(conn.commit).not.toHaveBeenCalled();
 expect(conn.query.mock.calls.some(([sql])=>sql.startsWith('INSERT'))).toBe(false);
});
test('an insert error rolls back without publishing',async()=>{
 conn.query.mockImplementation(async sql=>{if(sql.startsWith('INSERT'))throw new Error('simulated insert failure');return [[{id:'arabic-foundations'}]]});
 await expect(importDraft(db,prepared,dir)).rejects.toThrow('simulated');
 expect(conn.rollback).toHaveBeenCalledTimes(1);expect(conn.commit).not.toHaveBeenCalled();expect(conn.release).toHaveBeenCalledTimes(1);
});
