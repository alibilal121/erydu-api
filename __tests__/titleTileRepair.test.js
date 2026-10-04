const {orderedTokens,projectedMetadata,planTitle}=require('../scripts/lib/titleTileRepair');
const source=require('../docs/agents/reports/school-lesson-author/WP-EN-ZH-REP-TITLES-TILES/source-and-titles.json');
const sample={id:'e',lesson_id:'l',type:'word-order',question:'Order',correct_answer:'你好吗',options:['吗','你','好'],audio_url:null,hint:'Think',metadata:{ar:{question:'رتب',hint:'فكر'},accepted:['你好嗎']}};
test('all 70 actual Chinese tile banks have exactly one reconstructable original token order',()=>{
 for(const e of source.word_order){const tokens=orderedTokens(e);expect(tokens.join('')).toBe(e.correct_answer);expect([...tokens].sort()).toEqual([...(typeof e.options==='string'?JSON.parse(e.options):e.options)].sort());}
});
test('repeated legitimate tokens retain exact counts',()=>{
 expect(orderedTokens({...sample,correct_answer:'我看看',options:['看','我','看']})).toEqual(['我','看','看']);
});
test('ambiguous, invalid, spaced/non-CJK and unsolvable source banks are rejected',()=>{
 for(const row of [{...sample,correct_answer:'甲甲甲',options:['甲','甲甲']},{...sample,options:['你','好','好']},{...sample,options:['你','']},{...sample,correct_answer:'I am here',options:['here','am','I']}])expect(()=>orderedTokens(row)).toThrow();
});
test('metadata adds only ordered tokens and is idempotent',()=>{
 const old=JSON.parse(JSON.stringify(sample));const result=projectedMetadata(sample,sample);
 expect(result.changed).toBe(true);expect(result.metadata).toEqual({...sample.metadata,word_order_tokens:['你','好','吗']});
 expect(sample).toEqual(old);expect(projectedMetadata(sample,{...sample,metadata:result.metadata}).changed).toBe(false);
});
test('concurrent canonical, audio, question, hint or other metadata edits stop the repair',()=>{
 for(const field of ['correct_answer','lesson_id','type','question','audio_url','hint'])expect(()=>projectedMetadata(sample,{...sample,[field]:'changed'})).toThrow();
 expect(()=>projectedMetadata(sample,{...sample,options:['好','你','吗']})).toThrow();
 expect(()=>projectedMetadata(sample,{...sample,metadata:{...sample.metadata,new_agent_field:true}})).toThrow();
});
test('157 title entries are unique, only target fields, with original source fields recorded',()=>{
 expect(source.titles).toHaveLength(157);expect(new Set(source.titles.map(e=>e.table+':'+e.id)).size).toBe(157);
 for(const e of source.titles){expect(['name_target','title_target']).toContain(e.field);expect(e.expected_target).toBeNull();expect(e.expected_source.length).toBeGreaterThan(0);expect(e.expected_ar.length).toBeGreaterThan(0);}
});
test('titles fill blank values, preserve existing values and reject changed sources',()=>{
 const e=source.titles.find(e=>e.table==='units');const row={id:e.id,course_id:e.course_id,title:e.expected_source,title_ar:e.expected_ar,title_target:null};
 expect(planTitle(e,row)).toBe(true);expect(planTitle(e,{...row,title_target:e.value})).toBe(false);
 for(const change of [{title:'changed'},{title_ar:'تغيير'},{title_target:'other title'},{course_id:'wrong'}])expect(()=>planTitle(e,{...row,...change})).toThrow();
 expect(()=>planTitle({...e,field:'title_ar'},row)).toThrow();
});
test('JSON-encoded metadata/options preserve existing Arabic and accepted answers',()=>{
 const e={...sample,metadata:JSON.stringify(sample.metadata),options:JSON.stringify(sample.options)};
 expect(projectedMetadata(e,e).metadata.ar).toEqual(sample.metadata.ar);
 expect(projectedMetadata(e,e).metadata.accepted).toEqual(sample.metadata.accepted);
});
