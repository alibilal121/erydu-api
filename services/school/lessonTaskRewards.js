'use strict';
const db=require('../../config/database');
async function award(userId,lessonId,taskId){
 const Rewards=require('../economy/rewardsConfig');
 const attempt=Number(await Rewards.get('school_block_attempt',5))||0,correct=Number(await Rewards.get('school_block_correct',10))||0;
 const c=await db.getConnection();try{await c.beginTransaction();
 await c.query('SELECT id FROM school_lessons WHERE id=? FOR UPDATE',[lessonId]);
 const [old]=await c.query('SELECT task_id FROM school_lesson_task_rewards WHERE user_id=? AND lesson_id=? AND task_id=?',[userId,lessonId,taskId]);
 if(old.length){await c.commit();return 0;}
 const [completed]=await c.query('SELECT lesson_id FROM school_lesson_activity_rewards WHERE user_id=? AND lesson_id=?',[userId,lessonId]);
 const xp=completed.length?0:Math.max(0,attempt)+Math.max(0,correct);
 if(xp)await require('../economy/economyService').awardXP(userId,xp,'school.task.correct',{source:'school.lesson.task',ref_id:require('crypto').createHash('sha256').update(lessonId+':'+taskId).digest('hex')},c);
 await c.query('INSERT INTO school_lesson_task_rewards (user_id,lesson_id,task_id,xp_earned) VALUES (?,?,?,?)',[userId,lessonId,taskId,xp]);await c.commit();return xp;
 }catch(e){await c.rollback();throw e}finally{c.release()}
}
module.exports={award};
