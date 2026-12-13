'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root='/path/to/local/workspace/apps/erydu-api';
const db=require(root+'/config/database');
const {auditExercise}=require(root+'/scripts/audit-course-draft');
const {localizeExercise,serializeGuidebook}=require(root+'/helpers/i18nContent');
const out='/path/to/local/workspace/beginner-review-after-tiles-20261004T122200Z';
const parse=v=>typeof v==='string'?(()=>{try{return JSON.parse(v)}catch{return {}}})():v||{};
const filled=v=>typeof v==='string'&&v.trim()&&v.trim()!=='[]'&&v.trim()!=='{}';
(async()=>{
 let conn;
 try{
  conn=await db.getConnection();
  await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  const [courses]=await conn.query("SELECT id,language,level,name,name_ar,name_target FROM courses WHERE id<>'school' ORDER BY id");
  const [units]=await conn.query("SELECT id,course_id,title,title_ar,title_target,order_number FROM units WHERE course_id<>'school' ORDER BY course_id,order_number");
  const [lessons]=await conn.query("SELECT l.id,l.unit_id,l.title,l.title_ar,l.title_target,l.order_number FROM lessons l JOIN units u ON u.id=l.unit_id WHERE u.course_id<>'school' ORDER BY u.course_id,u.order_number,l.order_number");
  const [exercises]=await conn.query("SELECT e.id,e.lesson_id,e.type,e.question,e.options,e.correct_answer,e.audio_url,e.hint,e.metadata FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE u.course_id<>'school' ORDER BY e.id");
  const [vocab]=await conn.query("SELECT id,course_id,translation,translation_ar,example_sentence,example_translation_ar FROM vocabulary WHERE course_id<>'school' ORDER BY id");
  const [guides]=await conn.query("SELECT g.id,g.unit_id,g.title,g.title_ar,g.grammar_notes,g.grammar_notes_ar,g.key_phrases,g.key_phrases_ar,g.tips,g.tips_ar FROM guidebooks g JOIN units u ON u.id=g.unit_id WHERE u.course_id<>'school' ORDER BY u.course_id,u.order_number");
  await conn.rollback();
  fs.mkdirSync(out,{mode:0o700});
  const summaries=[], findings=[];
  for(const c of courses){
   const us=units.filter(u=>u.course_id===c.id).map(u=>({...u,lessons:lessons.filter(l=>l.unit_id===u.id).map(l=>({...l,exercises:exercises.filter(e=>e.lesson_id===l.id)}))}));
   const es=us.flatMap(u=>u.lessons.flatMap(l=>l.exercises));
   const snapshot=path.join(out,c.id+'.json');
   fs.writeFileSync(snapshot,JSON.stringify({course:c,units:us},null,2),{mode:0o600});
   const cli=spawnSync(process.execPath,[root+'/scripts/audit-course-draft.js',snapshot],{encoding:'utf8'});
   if(cli.error||![0,1].includes(cli.status))throw Error('AUDIT_PROCESS_FAILED');
   fs.writeFileSync(path.join(out,c.id+'-audit.txt'),cli.stdout,{mode:0o600});
   const summary=cli.stdout.match(/SUMMARY: (\d+) failures, (\d+) warnings/);
   if(!summary)throw Error('AUDIT_SUMMARY_MISSING');
   const raw=[],arabic=[];
   for(const e of es){
    for(const [severity,rule,message] of auditExercise(e))raw.push({id:e.id,type:e.type,severity,rule,message});
    for(const [severity,rule,message] of auditExercise(localizeExercise(e,'ar')))arabic.push({id:e.id,type:e.type,severity,rule,message});
   }
   const vs=vocab.filter(v=>v.course_id===c.id),gs=guides.filter(g=>us.some(u=>u.id===g.unit_id));
   const missingArabic=es.filter(e=>!['question','hint','feedback'].every(f=>filled(parse(e.metadata).ar?.[f]))).map(e=>e.id);
   const byRule={};for(const i of raw){const k=i.severity+' '+i.rule;byRule[k]=(byRule[k]||0)+1;}
   const nonAudio=raw.filter(i=>i.severity==='FAIL'&&!(i.rule==='R5'&&i.type==='listening'));
   const guideMissing=gs.filter(g=>!['en','ar'].every(lang=>{const s=serializeGuidebook(g,lang);return ['title','grammarNotes','keyPhrases','tips'].every(f=>filled(s[f]));})).map(g=>g.id);
   const item={course_id:c.id,language:c.language,units:us.length,lessons:us.reduce((n,u)=>n+u.lessons.length,0),exercises:es.length,
    cli_failures:+summary[1],cli_warnings:+summary[2],by_rule:byRule,non_audio_failures:nonAudio.length,
    arabic_r6_warnings:arabic.filter(i=>i.rule==='R6').length,
    course_titles_complete:['name','name_ar','name_target'].every(f=>filled(c[f])),
    unit_titles_complete:us.filter(u=>['title','title_ar','title_target'].every(f=>filled(u[f]))).length,
    lesson_titles_complete:us.flatMap(u=>u.lessons).filter(l=>['title','title_ar','title_target'].every(f=>filled(l[f]))).length,
    arabic_support_complete:es.length-missingArabic.length,vocabulary:vs.length,vocabulary_ar:vs.filter(v=>filled(v.translation_ar)).length,
    vocabulary_examples:vs.filter(v=>filled(v.example_sentence)).length,vocabulary_examples_ar:vs.filter(v=>filled(v.example_translation_ar)).length,
    guidebooks:gs.length,guidebook_fields_complete:gs.length-guideMissing.length,cli_exit:cli.status};
   summaries.push(item);findings.push({course_id:c.id,raw,arabic,missing_arabic_support_ids:missingArabic,incomplete_guidebook_ids:guideMissing});
  }
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summaries,null,2),{mode:0o600});
  fs.writeFileSync(path.join(out,'findings.json'),JSON.stringify(findings,null,2),{mode:0o600});
  console.log(JSON.stringify({output:out,nonAudioFailures:summaries.reduce((n,s)=>n+s.non_audio_failures,0),summaries:summaries.filter(s=>['english-essentials','chinese-basics'].includes(s.course_id))},null,2));
 }finally{if(conn){try{await conn.rollback()}catch{}conn.release()}await db.end()}
})().catch(e=>{console.error(e.code||e.message||'AUDIT_FAILED');process.exitCode=1});
