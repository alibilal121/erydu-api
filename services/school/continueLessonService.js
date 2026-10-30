'use strict';
const db=require('../../config/database');
const SL=require('./lang');
async function get(userId, requestedLang='ar',role){
  const lang=['ar','en','ku'].includes(requestedLang)?requestedLang:'ar';
  const [enrollment]=await db.query('SELECT grade_id,branch_id FROM school_student_curriculum WHERE user_id=? LIMIT 1',[userId]);
  const current=enrollment[0];
  if(!current?.grade_id)return {kind:'not_enrolled'};
  // Same published curriculum as the book list, including lessons without units.
  // Both current task progress and older block answers indicate an active lesson.
  const [rows]=await db.query(`SELECT l.id AS lesson_id,l.has_custom_layout,
    COALESCE(tt.trans_value,te.trans_value,${SL.cols('l','title',lang)},l.code) AS lesson_title,
    COALESCE(${SL.cols('u','title',lang)},'') AS unit_title,
    s.id AS subject_id,COALESCE(${SL.cols('s','name',lang)}) AS subject_name,s.color,
    progress.last_at
    FROM school_lessons l
    LEFT JOIN school_units u ON u.id=l.unit_id
    JOIN school_terms t ON t.id=COALESCE(l.term_id,u.term_id)
    JOIN school_subjects s ON s.id=t.subject_id
    LEFT JOIN translations tt ON tt.trans_key=CONCAT('school.lesson.',l.id,'.title') AND tt.lang_code=?
    LEFT JOIN translations te ON te.trans_key=CONCAT('school.lesson.',l.id,'.title') AND te.lang_code='${SL.fbLang(lang)}'
    LEFT JOIN (
      SELECT lesson_id,MAX(updated_at) AS last_at FROM (
        SELECT lesson_id,updated_at FROM school_lesson_activity_progress WHERE user_id=?
        UNION ALL
        SELECT lesson_id,updated_at FROM lesson_block_answers WHERE user_id=?
      ) activity GROUP BY lesson_id
    ) progress ON progress.lesson_id=l.id
    WHERE t.grade_id=? AND (t.branch_id IS NULL OR t.branch_id <=> ?)
      AND l.status='published'
      AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(l.content_json_published,'$.is_placeholder')),'false') NOT IN ('true','1')
      AND (COALESCE(JSON_LENGTH(l.content_json_published,'$.blocks'),0)>0
        OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(l.content_json_published,'$.layout.html')),'')<>''
        OR EXISTS (SELECT 1 FROM school_items i WHERE i.lesson_id=l.id AND i.status='published'))
      AND NOT EXISTS (SELECT 1 FROM school_lesson_completions c WHERE c.user_id=? AND c.lesson_id=l.id)
    ORDER BY (progress.last_at IS NULL),progress.last_at DESC,t.rank_order,COALESCE(u.rank_order,9999),l.rank_order,l.id
    LIMIT 1`,[lang,userId,userId,current.grade_id,current.branch_id||null,userId]);
  const lesson=rows[0];
  if(!lesson)return {kind:'all_complete',grade_id:current.grade_id};
  const state=await require('./lessonActivityService').state(userId,lesson.lesson_id,role);
  return {kind:lesson.last_at?'in_progress':'next_unstarted',grade_id:current.grade_id,
    lesson_id:lesson.lesson_id,lesson_title:lesson.lesson_title,unit_title:lesson.unit_title,
    subject_id:lesson.subject_id,subject_name:lesson.subject_name,subject_color:lesson.color||'#10B981',
    has_custom_layout:!!lesson.has_custom_layout,progress_pct:Math.min(95,Math.max(0,Number(state.percent)||0))};
}
module.exports={get};
