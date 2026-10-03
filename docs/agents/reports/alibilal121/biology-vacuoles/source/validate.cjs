const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');
const {loadBundle,currentValidators}=require('../import-lesson.cjs');
const root=path.resolve(__dirname,'..');const entries=loadBundle();
const {validate,flags}=currentValidators(path.resolve(__dirname,'../../../../../../'));
for(const e of entries){
 assert.deepEqual(validate(e.content),[]);
 assert.equal(flags(e.content).exercise_block_count,0);
 assert.equal(flags(e.content).has_custom_layout,1);
 const ids=e.content.blocks.map(b=>b.id);
 const slots=[...e.content.layout.html.matchAll(/data-block="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual([...slots].sort(),[...ids].sort());
 assert.equal(new Set(slots).size,slots.length);
 assert.equal(e.content.blocks.filter(b=>b.type==='custom.video').length,2);
 assert.ok(!/[?؟]|<input|<textarea|<form/.test(e.content.layout.html));
 assert.ok(e.content.blocks.every(b=>!/[?؟]/.test(JSON.stringify(b))));
 assert.ok(/prefers-reduced-motion/.test(e.content.layout.css));
 assert.ok(e.content.layout.css.split('}').map(r=>r.split('{')[0].trim()).filter(s=>s&&!s.startsWith('@')&&!/^(from|to|\d+%)/.test(s)).every(s=>s.split(',').every(x=>x.trim().startsWith('.lesson-custom-scope'))));
 console.log('PASS: platform schema, '+ids.length+' placed blocks, no questions or exercises, two native videos, scoped responsive CSS.');
}
