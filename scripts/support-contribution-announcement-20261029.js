'use strict';
const db=require('../config/database');
const {notify}=require('../services/notificationService');
const KEY='contribution-gifts-launch-20261029';
const title='🎁 ساعدنا نطوّر إريدو واحصل على شهر Pro هدية!';
const body='وجدت خطأ في درس أو سؤال، مشكلة في التطبيق، أو عندك فكرة مفيدة وقابلة للتنفيذ؟ أرسلها من «الدعم ← الإبلاغ عن خطأ أو اقتراح فكرة».\n\nلأخطاء المحتوى، اذكر الصف والفرع إن وجد، واسم الكتاب والدرس، ورقم الصفحة أو السؤال، مع توضيح الخطأ والتصحيح المقترح ودليل أو صورة إن أمكن.\n\nبعد مراجعة الفريق، تحصل المساهمة المقبولة على 30 يومًا من Pro مجانًا. المكافأة للمساهمات المفيدة التي يتم التحقق منها وقبولها، وليست لكل إرسال، ولا تُمنح مرتين عن المشكلة أو الفكرة نفسها.';
async function deliver(userId){
 // Reserve before delivery: retries never broadcast twice to the same account.
 const [claim]=await db.query('INSERT IGNORE INTO support_contribution_announcements (campaign_key,user_id) VALUES (?,?)',[KEY,userId]);
 if(!claim.affectedRows)return {skipped:1};
 const result=await notify(userId,{type:'admin_broadcast',category:'system',override:{title,body,icon:'🎁',action_url:'/support?tab=contributions'}});
 if(!result?.ok)return {failed:1};
 const [[notification]]=await db.query('SELECT id FROM notifications WHERE user_id=? AND title=? AND action_url=? ORDER BY id DESC LIMIT 1',[userId,title,'/support?tab=contributions']);
 await db.query('UPDATE support_contribution_announcements SET sent_at=NOW(),notification_id=? WHERE campaign_key=? AND user_id=?',[notification?.id||null,KEY,userId]);
 return {attempted:1,in_app:result.in_app?1:0,push_sent:Number(result.push?.sent)||0};
}
(async()=>{
 const mode=process.argv[2];if(!['preview','send'].includes(mode))throw Error('Use preview or send');
 const [[admin]]=await db.query("SELECT id FROM users WHERE role='admin' AND suspended_at IS NULL AND deletion_requested_at IS NULL ORDER BY id LIMIT 1");
 if(!admin)throw Error('No active admin');
 if(mode==='preview'){
  const result=await deliver(admin.id);
  const [[saved]]=await db.query('SELECT title,body,action_url FROM notifications WHERE user_id=? AND title=? ORDER BY id DESC LIMIT 1',[admin.id,title]);
  if(!saved||saved.body!==body||saved.action_url!=='/support?tab=contributions')throw Error('Preview was not stored correctly; do not broadcast');
  console.log(JSON.stringify({mode,result,preview_verified:true}));return;
 }
 const [[preview]]=await db.query('SELECT notification_id FROM support_contribution_announcements WHERE campaign_key=? AND user_id=? AND sent_at IS NOT NULL',[KEY,admin.id]);
 if(!preview?.notification_id)throw Error('Verify the admin preview first');
 const [targets]=await db.query('SELECT id FROM users WHERE suspended_at IS NULL AND deletion_requested_at IS NULL');
 const counts={target:targets.length,attempted:0,in_app:0,push_sent:0,failed:0,skipped:0};
 for(const u of targets){const r=await deliver(u.id);for(const [k,v]of Object.entries(r))counts[k]+=v}
 if(counts.attempted)await db.query("INSERT INTO admin_notifications (title,body,target_audience,target_id,created_by) VALUES (?,?,'all',NULL,?)",[title,body,admin.id]);
 console.log(JSON.stringify({mode,counts}));
})().then(()=>db.end()).catch(e=>{console.error(e.message);db.end();process.exitCode=1});
