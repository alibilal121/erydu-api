'use strict';
const db=require('../config/database');
const RESOURCES=[
 ['language_courses','courses','/learning/studio'],['language_units','units','/learning/studio'],['language_lessons','lessons','/learning/studio'],['language_exercises','exercises','/learning/exercises'],
 ['stories','stories','/learning/studio'],['radio','radio_episodes','/content/radio'],['roleplay','roleplay_scenarios','/roleplay-config'],['media','media','/learning/media'],
 ['school_stages','school_stages','/curriculum/stages'],['school_grades','school_grades','/curriculum/grades'],['school_branches','school_branches','/curriculum/branches'],['school_subjects','school_subjects','/curriculum/subjects'],['school_books','school_terms','/curriculum/terms'],['school_units','school_units','/curriculum/units'],['school_lessons','school_lessons','/curriculum/studio'],['school_questions','school_items','/curriculum/items'],['school_skills','school_skills','/curriculum/skills'],['school_exams','school_assessments','/curriculum/assessments'],['schools','school_schools','/curriculum/schools'],['classes','school_classes','/curriculum/schools'],
 ['daily_quests','daily_quests','/gamification/quests'],['achievements','achievements','/gamification/achievements'],['adventure_locations','adventure_locations','/adventure'],['adventure_quests','adventure_quests','/adventure/quests'],['marketplace_books','marketplace_books','/marketplace/books'],['marketplace_units','marketplace_book_units','/marketplace/books'],['marketplace_lessons','marketplace_book_lessons','/marketplace/books']
];
function configStatus(enabled,configured){return enabled?(configured?'configured':'missing'):'disabled'}
async function configCheck(id,to,read){
 try{const r=await read();return {id,to,enabled:!!r.enabled,configured:!!r.configured,status:configStatus(!!r.enabled,!!r.configured)}}
 catch{return {id,to,enabled:null,configured:null,status:'unknown'}}
}
async function configuration(){
 return Promise.all([
  configCheck('email','/settings/email',async()=>{const s=await require('./emailSettingsService').getSafe();return {enabled:s.enabled,configured:!!s.smtpHost&&!!s.smtpUser&&!!s.smtpPassSet}}),
  configCheck('recaptcha','/integrations/recaptcha',async()=>{const s=await require('./recaptchaService').get();return {enabled:s.enabled,configured:!!s.siteKey&&!!s.secretKey}}),
  configCheck('google','/integrations/google',async()=>{const s=await require('./googleOAuthService').get();return {enabled:s.enabled,configured:!!s.clientId}}),
  configCheck('apple','/integrations/apple',async()=>{const s=await require('./appleOAuthService').get();return {enabled:s.enabled,configured:!!s.serviceId&&!!s.redirectUri}}),
  configCheck('sms','/integrations/sms',async()=>{const s=await require('./smsService').get();return {enabled:s.enabled,configured:!!s.accountSid&&!!s.authToken}}),
  configCheck('ai','/settings/ai',async()=>{const s=await require('./aiConfig').getSafeSettings();return {enabled:true,configured:['deepseek','gemini','claude'].some(p=>s[p+'_key_configured'])}}),
  configCheck('payments','/payments/settings',async()=>{const s=await require('./paymentService').getConfig();return {enabled:s.provider!=='disabled',configured:s.provider==='manual'||(s.provider==='stripe'&&!!s.stripe_secret_key&&!!s.success_url&&!!s.cancel_url)}})
 ]);
}
async function readiness(){
 const resources=await Promise.all(RESOURCES.map(async([id,table,to])=>{
  try{const [[r]]=await db.query('SELECT COUNT(*) count FROM '+table);return {id,to,count:Number(r.count),status:Number(r.count)===0?'empty':'has_data'}}
  catch{return {id,to,count:null,status:'unknown'}}
 }));
 const tasks=[
  db.query(`SELECT c.id,c.name,c.name_ar,c.language,c.language_ar,c.level,c.is_published,
   (SELECT COUNT(*) FROM units cu WHERE cu.course_id=c.id) unit_count,
   (SELECT COUNT(*) FROM lessons cl JOIN units cu ON cu.id=cl.unit_id WHERE cu.course_id=c.id) lesson_count,
   (SELECT COUNT(*) FROM units cu WHERE cu.course_id=c.id AND NOT EXISTS(SELECT 1 FROM lessons cl WHERE cl.unit_id=cu.id)) empty_units,
   (SELECT COUNT(*) FROM lessons cl JOIN units cu ON cu.id=cl.unit_id WHERE cu.course_id=c.id AND NOT EXISTS(SELECT 1 FROM exercises e WHERE e.lesson_id=cl.id)) lessons_without_exercises,
   u.id last_unit_id,u.title last_unit_title,u.title_ar last_unit_title_ar,u.order_number last_unit_order,
   l.id last_lesson_id,l.title last_lesson_title,l.title_ar last_lesson_title_ar,l.order_number last_lesson_order,
   (SELECT COUNT(*) FROM exercises e WHERE e.lesson_id=l.id) last_lesson_exercises
   FROM courses c
   LEFT JOIN units u ON u.id=(SELECT ux.id FROM units ux WHERE ux.course_id=c.id ORDER BY ux.order_number DESC,ux.created_at DESC,ux.id DESC LIMIT 1)
   LEFT JOIN lessons l ON l.id=(SELECT lx.id FROM lessons lx WHERE lx.unit_id=u.id ORDER BY lx.order_number DESC,lx.created_at DESC,lx.id DESC LIMIT 1)
   ORDER BY lesson_count ASC,c.name,c.id`),
  db.query(`SELECT t.id,t.code,t.name_ar,t.name_en,t.grade_id,g.name_ar grade_ar,g.name_en grade_en,
   s.name_ar subject_ar,s.name_en subject_en,br.name_ar branch_ar,br.name_en branch_en,
   (SELECT COUNT(*) FROM school_units su WHERE su.term_id=t.id) unit_count,
   (SELECT COUNT(*) FROM school_lessons sl LEFT JOIN school_units su ON su.id=sl.unit_id WHERE COALESCE(sl.term_id,su.term_id)=t.id) lesson_count,
   (SELECT COUNT(*) FROM school_units su WHERE su.term_id=t.id AND NOT EXISTS(SELECT 1 FROM school_lessons sl WHERE sl.unit_id=su.id)) empty_units,
   u.id last_unit_id,u.title_ar last_unit_title_ar,u.title_en last_unit_title_en,u.rank_order last_unit_order,
   l.id last_lesson_id,l.title_ar last_lesson_title_ar,l.title_en last_lesson_title_en,l.rank_order last_lesson_order,l.status last_lesson_status
   FROM school_terms t LEFT JOIN school_grades g ON g.id=t.grade_id LEFT JOIN school_subjects s ON s.id=t.subject_id LEFT JOIN school_branches br ON br.id=t.branch_id
   LEFT JOIN school_units u ON u.id=(SELECT ux.id FROM school_units ux WHERE ux.term_id=t.id ORDER BY ux.rank_order DESC,ux.created_at DESC,ux.id DESC LIMIT 1)
   LEFT JOIN school_lessons l ON l.id=(SELECT lx.id FROM school_lessons lx WHERE lx.unit_id=u.id OR (u.id IS NULL AND lx.term_id=t.id) ORDER BY lx.rank_order DESC,lx.created_at DESC,lx.id DESC LIMIT 1)
   ORDER BY lesson_count ASC,g.rank_order,s.code,t.rank_order,t.id`)
 ];
 const [langs,books,config]=await Promise.all([...tasks.map(async p=>{try{const [rows]=await p;return {rows,status:'ok'}}catch{return {rows:[],status:'unknown'}}}),configuration()]);
 resources.sort((a,b)=>a.count===null&&b.count===null?a.id.localeCompare(b.id):a.count===null?1:b.count===null?-1:a.count-b.count||a.id.localeCompare(b.id));
 return {generated_at:new Date().toISOString(),resources,configuration:config,languages:langs.rows,school_books:books.rows,languages_status:langs.status,school_books_status:books.status};
}
module.exports={readiness,configuration,configStatus,configCheck,RESOURCES};
