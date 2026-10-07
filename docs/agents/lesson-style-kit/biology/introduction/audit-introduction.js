// Local replica of the platform validator + scripts/audit-school-lesson.js (rules copied from curriculumService.js)
const fs=require('fs');
const ALLOWED=new Set(['heading','paragraph','custom.image','custom.video','custom.audio','custom.exercise','custom.callout','divider','custom.trueFalse','custom.matching','custom.flashcards','custom.quiz','custom.writing','custom.dragWords','custom.fillBlanks','custom.typeAnswer','custom.categorize','custom.sortOrder','custom.memory','custom.hotspot','custom.estimate','custom.speedQuiz','custom.balloonPop','custom.mysteryBoxes','custom.answerCatcher','custom.snakeKnowledge','custom.answerCannon']);
function validate(content){const errors=[];if(!content||typeof content!=='object')return['content must be an object'];if(!Array.isArray(content.blocks))return['content.blocks must be an array'];
 if(content.blocks.length>500)errors.push('too many blocks');const seen=new Set();
 content.blocks.forEach((b,i)=>{const at=`blocks[${i}]`;if(!b||typeof b!=='object'){errors.push(at+': not an object');return;}
  if(!b.id||typeof b.id!=='string')errors.push(at+': missing id');else if(seen.has(b.id))errors.push(`${at}: duplicate id "${b.id}"`);else seen.add(b.id);
  if(!b.type||!ALLOWED.has(b.type)){errors.push(`${at}: unknown type "${b.type}"`);return;}
  const p=b.props;
  if(b.type==='custom.callout'){if(!p||!['tip','info','warning'].includes(p.kind))errors.push(at+': callout.kind');if(!p||typeof p.text!=='string')errors.push(at+': callout text');}
  if(b.type==='custom.trueFalse'){if(!p||typeof p.question!=='string'||!p.question.trim())errors.push(at+': tf question');if(!p||typeof p.answer!=='boolean')errors.push(at+': tf answer');}
  if(b.type==='custom.matching'){if(!p||!Array.isArray(p.pairs)||p.pairs.length<2)errors.push(at+': matching pairs');else p.pairs.forEach((x,k)=>{if(!x||typeof x.left!=='string'||typeof x.right!=='string')errors.push(`${at}.pairs[${k}]`);});}
  if(b.type==='custom.flashcards'){if(!p||!Array.isArray(p.cards)||p.cards.length<1)errors.push(at+': cards');else p.cards.forEach((c,k)=>{if(!c||typeof c.front!=='string'||typeof c.back!=='string')errors.push(`${at}.cards[${k}]`);});}
  if(b.type==='custom.quiz'){if(!p||typeof p.question!=='string'||!p.question.trim())errors.push(at+': quiz question');if(!p||!Array.isArray(p.options)||p.options.length<2)errors.push(at+': quiz options');if(!p||typeof p.answerIndex!=='number'||p.answerIndex<0||(Array.isArray(p.options)&&p.answerIndex>=p.options.length))errors.push(at+': quiz answerIndex');}
 });
 const L=content.layout;if(L){if(typeof L.html==='string'){const h=L.html;if(h.length>200000)errors.push('html too large');if(/<\s*script\b/i.test(h))errors.push('script');if(/<\s*iframe\b/i.test(h))errors.push('iframe');if(/<\s*(object|embed)\b/i.test(h))errors.push('object/embed');if(/\son[a-z]+\s*=/i.test(h))errors.push('inline handler');if(/javascript\s*:/i.test(h))errors.push('javascript:');if(/<\s*meta\b|<\s*link\b|<\s*base\b/i.test(h))errors.push('meta/link/base');}
  if(typeof L.css==='string'){const c=L.css;if(c.length>100000)errors.push('css too large');if(/@import/i.test(c))errors.push('@import');if(/url\s*\(\s*['"]?\s*javascript:/i.test(c))errors.push('css js url');if(/expression\s*\(/i.test(c))errors.push('css expression');}}
 return errors;}
const PLAIN=new Set(['heading','paragraph','divider','custom.image','custom.video','custom.audio','custom.callout']);
const ALLOWED_TAGS=new Set('div section article header footer main aside nav span p h1 h2 h3 h4 h5 h6 ul ol li dl dt dd strong em b i u s small code pre blockquote hr br img figure figcaption table thead tbody tr td th a details summary label input button select option dialog fieldset legend progress meter'.split(' '));
function audit(file){const fails=[],warns=[];const j=JSON.parse(fs.readFileSync(file,'utf8'));
 validate(j).forEach(e=>fails.push('platform validator: '+e));
 const blocks=j.blocks||[];const types={};blocks.forEach(b=>types[b.type]=(types[b.type]||0)+1);const inter=Object.keys(types).filter(t=>!PLAIN.has(t));
 const L=j.layout||{};const html=L.html||'',css=L.css||'';
 if(blocks.length!==7)fails.push('Introduction requires 7 text blocks');if(inter.length!==0)fails.push('Introduction must be text only');
 if(!blocks.some(b=>b.type==='custom.callout'))warns.push('no callout');
 const ph=[...html.matchAll(/data-block="([^"]+)"/g)].map(m=>m[1]);const ids=new Set(blocks.map(b=>b.id));
 ph.filter(i=>!ids.has(i)).forEach(i=>fails.push(`layout places missing block "${i}"`));
 blocks.filter(b=>!ph.includes(b.id)).forEach(b=>warns.push(`block "${b.id}" not placed`));
 ph.filter((i,k)=>ph.indexOf(i)!==k).forEach(i=>warns.push(`block "${i}" placed twice`));
 if(!/<header\b/i.test(html))warns.push('no header');if(!/<h2\b/i.test(html))warns.push('no h2');
 const h1=(html.match(/<h1\b/g)||[]).length;if(h1!==1)fails.push(`h1 count ${h1}`);
 // allowed tags
 [...html.matchAll(/<\s*([a-z0-9]+)/gi)].map(m=>m[1].toLowerCase()).filter(t=>!ALLOWED_TAGS.has(t)).forEach(t=>fails.push('disallowed tag <'+t+'>'));
 // CSS scoping
 const rules=css.split('}').map(r=>r.split('{')[0].trim()).filter(s=>s&&!s.startsWith('@')&&!/^(from|to|\d+%)/.test(s));
 const unscoped=rules.filter(s=>!s.split(',').every(x=>x.trim().startsWith('.lesson-custom-scope')));
 if(unscoped.length)fails.push(`${unscoped.length} unscoped CSS rules e.g. "${unscoped[0].slice(0,50)}"`);
 if(!/@media/.test(css))warns.push('no @media');
 // i18n parity
 if(j.i18n){for(const lg of Object.keys(j.i18n)){const ib=j.i18n[lg].blocks||[];if(JSON.stringify(ib.map(b=>b.id+b.type))!==JSON.stringify(blocks.map(b=>b.id+b.type)))fails.push('i18n.'+lg+' blocks mismatch');
   const ih=(j.i18n[lg].layout||{}).html||'';const iph=[...ih.matchAll(/data-block="([^"]+)"/g)].map(m=>m[1]);if(JSON.stringify(iph)!==JSON.stringify(ph))fails.push('i18n.'+lg+' layout placeholders differ');}}
 console.log(`${file}\n  blocks: ${blocks.length}, interactive types: ${inter.length} (${inter.map(t=>t.replace('custom.','')).join(', ')})\n  layout html: ${html.length} chars, css: ${css.length} chars, total json: ${fs.statSync(file).size} bytes`);
 fails.forEach(f=>console.log('FAIL  '+f));warns.forEach(w=>console.log('WARN  '+w));
 console.log(fails.length?`\nRESULT: FAIL (${fails.length} problems, ${warns.length} warnings)`:`\nRESULT: PASS (${warns.length} warnings)`);process.exit(fails.length?1:0);}
audit(process.argv[2]);

