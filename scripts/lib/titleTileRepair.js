'use strict';
const {isDeepStrictEqual:equal}=require('node:util');
const norm=s=>String(s??'').toLowerCase().normalize('NFC').replace(/[¿¡?!.,;:"“”«»()]/g,' ').replace(/\s+/g,' ').trim();
const compact=s=>norm(s).replace(/\s+/g,'');
const parse=v=>typeof v==='string'?JSON.parse(v):v;
function orderedTokens(row) {
 const options=parse(row.options);
 if(!Array.isArray(options)||options.length<2||options.length>20||options.some(s=>typeof s!=='string'||!compact(s)))throw Error('INVALID_TILES '+row.id);
 const answer=String(row.correct_answer||'');
 if(!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(answer)||/\s/.test(answer))throw Error('NOT_COMPACT_CJK '+row.id);
 const goal=compact(answer),counts=new Map();for(const value of options)counts.set(value,(counts.get(value)||0)+1);
 if(options.reduce((n,t)=>n+compact(t).length,0)!==goal.length)throw Error('UNSOLVABLE_TILES '+row.id);
 const solutions=[];
 function visit(position,used) {
  if(solutions.length>1)return;
  if(position===goal.length){if(used.length===options.length)solutions.push([...used]);return;}
  for(const [token,count] of counts){const word=compact(token);if(count&&goal.startsWith(word,position)){counts.set(token,count-1);used.push(token);visit(position+word.length,used);used.pop();counts.set(token,count);}}
 }
 visit(0,[]);
 if(solutions.length!==1)throw Error((solutions.length?'AMBIGUOUS_TILES ':'UNSOLVABLE_TILES ')+row.id);
 return solutions[0];
}
function projectedMetadata(source,current) {
 for(const field of ['id','lesson_id','type','question','correct_answer','audio_url','hint'])if(!equal(source[field]??null,current[field]??null))throw Error('STALE_ROW '+source.id+' '+field);
 if(!equal(parse(source.options),parse(current.options)))throw Error('STALE_OPTIONS '+source.id);
 const before=parse(source.metadata)||{},actual=parse(current.metadata)||{};
 const tokens=orderedTokens(source);
 const expected={...before,word_order_tokens:tokens};
 if(equal(actual,expected))return {metadata:actual,changed:false};
 if(!equal(actual,before))throw Error('STALE_METADATA '+source.id);
 if(before.word_order_tokens!==undefined&&!equal(before.word_order_tokens,tokens))throw Error('EXISTING_TOKEN_CONFLICT '+source.id);
 return {metadata:expected,changed:!equal(actual,expected)};
}
function planTitle(entry,current) {
 const schemas={courses:['name_target','name'],units:['title_target','title'],lessons:['title_target','title']};
 const fields=schemas[entry.table];if(!fields||entry.field!==fields[0]||entry.source_field!==fields[1])throw Error('INVALID_TITLE_TARGET');
 if(!entry.value||typeof entry.value!=='string'||entry.value.length>255)throw Error('INVALID_TITLE_VALUE');
 const ar=entry.table==='courses'?'name_ar':'title_ar';
 if(current.id!==entry.id||current[entry.source_field]!==entry.expected_source||current[ar]!==entry.expected_ar||
   (entry.course_id&&current.course_id!==entry.course_id)||(entry.unit_id&&current.unit_id!==entry.unit_id))throw Error('STALE_TITLE_SOURCE '+entry.id);
 if(current[entry.field]===entry.value)return false;
 if((current[entry.field]??null)!==entry.expected_target||String(current[entry.field]??'').trim())throw Error('TITLE_ALREADY_FILLED '+entry.id);
 return true;
}
module.exports={orderedTokens,projectedMetadata,planTitle};
