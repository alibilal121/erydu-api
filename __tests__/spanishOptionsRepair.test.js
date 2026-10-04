const {repairOptions,run}=require('../scripts/repair-spanish-options');
const row={id:'spa-test',type:'fill-blank',correct_answer:'número',options:['número','número','teléfono','país']};
test('removes duplicate choices without changing the answer or adding distractors',()=>{const r=repairOptions(row);expect(r.duplicate).toBe(true);expect(r.missing).toBe(false);expect(JSON.parse(r.after).sort()).toEqual(['número','teléfono','país'].sort());expect(row.correct_answer).toBe('número');});
test('inserts the already-authored missing answer and remains stable on replay',()=>{const r=repairOptions({...row,correct_answer:'Ana',options:['adiós','buenas noches','gracias','no']});expect(r.missing).toBe(true);expect(JSON.parse(r.after)).toContain('Ana');expect(JSON.parse(r.after)).toHaveLength(4);expect(repairOptions({...row,correct_answer:'Ana',options:r.after})).toBeNull();});
test('does not edit correct choices or word-order repeated tiles',()=>{expect(repairOptions({...row,options:['número','teléfono','país']})).toBeNull();expect(repairOptions({...row,type:'word-order'})).toBeNull();});
test('refuses malformed options and a single distinct choice',()=>{expect(()=>repairOptions({...row,options:[{text:'número'}]})).toThrow('Unsupported');expect(()=>repairOptions({...row,options:['número','número']})).toThrow('Insufficient');});
test('course-size mismatch rolls back before updating anything',async()=>{const conn={beginTransaction:jest.fn(),query:jest.fn(async()=>[[]]),rollback:jest.fn(),commit:jest.fn(),release:jest.fn()};await expect(run({getConnection:async()=>conn},null,true)).rejects.toThrow('Unexpected Spanish course size');expect(conn.rollback).toHaveBeenCalledTimes(1);expect(conn.commit).not.toHaveBeenCalled();expect(conn.query.mock.calls.some(([s])=>s.startsWith('UPDATE'))).toBe(false);});

test('repairs only the two known malformed email tiles without changing the sentence',()=>{
 const e={id:'spa-a1-u02-l04-ex04',type:'word-order',options:['ana@examplecom','correo','es','Mi'],correct_answer:'Mi correo es ana@example.com.'};
 const r=repairOptions(e);expect(JSON.parse(r.after)).toContain('ana@example.com.');expect(r.email_tile).toBe(true);
 expect(repairOptions({...e,id:'unrelated'})).toBeNull();expect(()=>repairOptions({...e,correct_answer:'Different sentence'})).toThrow('guard mismatch');
 expect(repairOptions({...e,options:r.after})).toBeNull();
});
