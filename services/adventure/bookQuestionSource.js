'use strict';
// Read authored data only. Never evaluate lesson HTML/scripts or generate answers.
function decode(s){return String(s||'').replace(/&#(x[0-9a-f]+|[0-9]+);/gi,(_,n)=>{const c=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return c>=0&&c<=0x10ffff?String.fromCodePoint(c):''}).replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[n]))}
function htmlText(s){return decode(String(s||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<br\s*\/?\s*>|<\/(?:p|div|h[1-6]|li|tr)>/gi,'\n').replace(/<[^>]*>/g,'')).replace(/[ \t]+/g,' ').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
function rich(value){
 if(typeof value==='string')return value.trim();
 if(Array.isArray(value))return value.map(rich).filter(Boolean).join('\n');
 if(!value||typeof value!=='object')return '';
 if(value.type==='table'||value.tableRows)return [value.tableColumns?.join(' — '),...(value.tableRows||[]).map(r=>r.map(rich).join(' — '))].filter(Boolean).join('\n');
 if(value.text)return rich(value.text);
 return rich(value.content||[]);
}
function blockText(b){return rich(b?.content)||rich(b?.props?.biologyText)||rich(b?.props?.text)||''}
function extractBookQuestions(content,lessonId){
 const blocks=Array.isArray(content?.blocks)?content.blocks:[],byId=new Map(blocks.map(b=>[b.id,b]));
 const pairs=[],math=[],seen=new Set;
 const add=(id,question,answer,refs={})=>{
  question=rich(question);answer=rich(answer);if(!question||!answer||question===answer)return;
  const fingerprint=question+'\u0000'+answer;if(seen.has(fingerprint))return;seen.add(fingerprint);
  pairs.push({id:String(id),question,answer,source:{lessonId,blockId:String(id),...refs}});
 };
 for(const [i,b]of blocks.entries()){
  const p=b.props||{},id=b.id||'block-'+i;
  const refs={blockId:String(id),pages:p.sourcePrintedPages||p.sourcePages||(p.sourcePdfPage?[p.sourcePdfPage]:p.page?[p.page]:p.printedPage?[p.printedPage]:[]),answerBlockIds:p.islamicAnswerIds||[]};
  if(p.biologyRole==='question')add(id,p.biologyTitle||p.biologyText||blockText(b),rich(p.answerBlocks),refs);
  if(p.physicsRole==='question')add(id,[p.title,p.text].filter((x,i,a)=>x&&a.indexOf(x)===i).join('\n')||blockText(b),rich(p.answer),refs);
  if(p.islamicRole==='qaGroup'&&Array.isArray(p.islamicAnswerIds)){
   const answers=p.islamicAnswerIds.map(id=>byId.get(id)).filter(Boolean).map(blockText);
   add(id,blockText(b)||p.islamicTitle,answers,refs);
  }
  if(p.chemistryRole==='question'&&p.chemistryAnswer)add(id,blockText(b)||p.chemistryTitle,p.chemistryAnswer,refs);
  if(b.type==='custom.writing'&&p.sample)add(id,p.prompt||p.title,p.sample,refs);
  if(b.type==='custom.matching')for(const [j,pair]of (p.pairs||[]).entries())add(id+':pair:'+j,pair.left,pair.right,refs);
  if(b.type==='custom.flashcards')for(const [j,card]of (p.cards||[]).entries())add(id+':card:'+j,card.front,card.back,refs);
  if(b.type==='custom.mathComplex'&&Array.isArray(p.expected)&&p.expected.length===2&&p.expected.every(Number.isFinite)){
   math.push({id:String(id),question:p.prompt||p.title||blockText(b),quiz:{mode:'complex',expected:p.expected,format:p.answerFormat||'equivalent'},source:{lessonId,blockId:String(id),...refs}});
  }
  if(b.type==='custom.mathRadical'&&[25,18,11,28].includes(p.radicand))math.push({id:String(id),question:p.title||p.prompt||blockText(b),quiz:{mode:'radical',radicand:p.radicand},source:{lessonId,blockId:String(id),...refs}});
 }
 // The approved chemistry page renderer stores original Q/A sections in HTML.
 // Accept only explicit question sections with an explicit answer element.
 if(content?.layout?.theme==='chemistry'){
  const html=String(content.layout.html||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');let i=0;
  const sections=html.match(/<section\b[^>]*class=["'][^"']*\bquestion\b[^"']*["'][^>]*>[\s\S]*?<\/section>/gi)||[];
  for(const section of sections){
   const question=section.match(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/i);
   const answer=section.match(/<(p|div)\b[^>]*class=["'][^"']*\banswer\b[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i);
   if(question&&answer)add('source-html:'+i++,htmlText(question[1]),htmlText(answer[2]),{format:'published-html'});
  }
 }
 return {pairs,math};
}
module.exports={extractBookQuestions,rich,htmlText};
