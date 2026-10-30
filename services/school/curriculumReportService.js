'use strict';
const db = require('../../config/database');
const numeric = row => Object.fromEntries(Object.entries(row).map(([k,v]) => [k, typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) && !['id','grade_id','subject_id'].includes(k) ? Number(v) : v]));
function periodDays(value) {
 const n = value === undefined ? 30 : Number(value);
 if (![7,30,90].includes(n)) throw Object.assign(Error('Choose 7, 30 or 90 days'), {status:400});
 return n;
}
function fillTrend(rows, days, now = new Date()) {
 const map = new Map(rows.map(r => [String(r.date).slice(0,10),r]));
 return Array.from({length:days},(_,i) => {
  const d = new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate() - days + 1 + i));
  const date = d.toISOString().slice(0,10);
  return {date,completions:0,learners:0,passed:0,...numeric(map.get(date)||{})};
 });
}
async function report(options = {}) {
 const days = periodDays(options.days);
 const now = new Date();
 const start = new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-days+1)).toISOString().slice(0,10);
 const joins = 'JOIN school_lessons l ON l.id=lc.lesson_id LEFT JOIN school_units u ON u.id=l.unit_id LEFT JOIN school_terms t ON t.id=COALESCE(l.term_id,u.term_id)';
 const results = await Promise.all([
  db.query(`SELECT
   (SELECT COUNT(*) FROM school_stages) stages,(SELECT COUNT(*) FROM school_grades) grades,
   (SELECT COUNT(*) FROM school_branches) branches,(SELECT COUNT(*) FROM school_subjects) subjects,
   (SELECT COUNT(*) FROM school_terms) books,(SELECT COUNT(*) FROM school_units) units,
   (SELECT COUNT(*) FROM school_lessons) lessons,
   (SELECT COUNT(*) FROM school_lessons WHERE status='published') published,
   (SELECT COUNT(*) FROM school_lessons WHERE status<>'published') unpublished,
   (SELECT COUNT(*) FROM school_items) items,
   (SELECT COUNT(*) FROM school_assessments) assessments,
   (SELECT COUNT(*) FROM school_assessments WHERE status='published') published_assessments,
   (SELECT COUNT(*) FROM school_lesson_written_reviews WHERE status='pending') pending_reviews,
   (SELECT COUNT(*) FROM school_units u WHERE NOT EXISTS(SELECT 1 FROM school_lessons l WHERE l.unit_id=u.id)) empty_units,
   (SELECT COUNT(*) FROM school_schools) schools,
   (SELECT COUNT(*) FROM school_schools WHERE status='active') active_schools,
   (SELECT COUNT(*) FROM school_classes) classes,
   (SELECT COUNT(DISTINCT teacher_id) FROM school_classes WHERE teacher_id IS NOT NULL) teachers,
   (SELECT COUNT(DISTINCT user_id) FROM school_enrollments WHERE status='active') enrolled_students,
   (SELECT COUNT(*) FROM school_enrollments WHERE status='active') enrollments,
   (SELECT COUNT(*) FROM school_student_curriculum) curriculum_students`),
  db.query(`SELECT COUNT(*) completions, COUNT(DISTINCT user_id) active_learners,
   COALESCE(SUM(passed=1),0) passed, ROUND(AVG(score)*100,1) accuracy,
   COALESCE(SUM(xp_earned),0) xp, COALESCE(SUM(gems_earned),0) gems
   FROM school_lesson_completions WHERE completed_at>=?`,[start]),
  db.query(`SELECT DATE_FORMAT(completed_at,'%Y-%m-%d') date,COUNT(*) completions,COUNT(DISTINCT user_id) learners,COALESCE(SUM(passed=1),0) passed
   FROM school_lesson_completions WHERE completed_at>=? GROUP BY DATE(completed_at) ORDER BY DATE(completed_at)`,[start]),
  db.query(`SELECT g.id,g.code,g.name_ar,g.name_en,
   (SELECT COUNT(*) FROM school_terms t WHERE t.grade_id=g.id) books,
   (SELECT COUNT(*) FROM school_student_curriculum sc WHERE sc.grade_id=g.id) learners,
   COALESCE(c.lessons,0) lessons,COALESCE(c.published,0) published,
   COALESCE(a.completions,0) completions,COALESCE(a.active_learners,0) active_learners,a.accuracy
   FROM school_grades g
   LEFT JOIN (SELECT t.grade_id,COUNT(*) lessons,SUM(l.status='published') published FROM school_lessons l LEFT JOIN school_units u ON u.id=l.unit_id JOIN school_terms t ON t.id=COALESCE(l.term_id,u.term_id) GROUP BY t.grade_id) c ON c.grade_id=g.id
   LEFT JOIN (SELECT t.grade_id,COUNT(*) completions,COUNT(DISTINCT lc.user_id) active_learners,ROUND(AVG(lc.score)*100,1) accuracy FROM school_lesson_completions lc ${joins} WHERE lc.completed_at>=? GROUP BY t.grade_id) a ON a.grade_id=g.id
   ORDER BY g.rank_order,g.code`,[start]),
  db.query(`SELECT s.id,s.code,s.name_ar,s.name_en,COALESCE(c.lessons,0) lessons,COALESCE(c.published,0) published,
   COALESCE(a.completions,0) completions,COALESCE(a.learners,0) learners,a.accuracy
   FROM school_subjects s
   LEFT JOIN (SELECT t.subject_id,COUNT(*) lessons,SUM(l.status='published') published FROM school_lessons l LEFT JOIN school_units u ON u.id=l.unit_id JOIN school_terms t ON t.id=COALESCE(l.term_id,u.term_id) GROUP BY t.subject_id) c ON c.subject_id=s.id
   LEFT JOIN (SELECT t.subject_id,COUNT(*) completions,COUNT(DISTINCT lc.user_id) learners,ROUND(AVG(lc.score)*100,1) accuracy FROM school_lesson_completions lc ${joins} WHERE lc.completed_at>=? GROUP BY t.subject_id) a ON a.subject_id=s.id
   ORDER BY completions DESC,lessons DESC,s.code`,[start]),
  db.query(`SELECT s.id,s.name_ar,s.name_en,s.city,s.status,
   (SELECT COUNT(*) FROM school_classes c WHERE c.school_id=s.id) classes,
   (SELECT COUNT(DISTINCT c.teacher_id) FROM school_classes c WHERE c.school_id=s.id) teachers,
   (SELECT COUNT(DISTINCT e.user_id) FROM school_enrollments e JOIN school_classes c ON c.id=e.class_id WHERE c.school_id=s.id AND e.status='active') students,
   (SELECT COUNT(*) FROM school_lesson_completions lc WHERE lc.completed_at>=? AND EXISTS(SELECT 1 FROM school_enrollments e JOIN school_classes c ON c.id=e.class_id WHERE e.user_id=lc.user_id AND e.status='active' AND c.school_id=s.id)) completions,
   (SELECT ROUND(AVG(lc.score)*100,1) FROM school_lesson_completions lc WHERE lc.completed_at>=? AND EXISTS(SELECT 1 FROM school_enrollments e JOIN school_classes c ON c.id=e.class_id WHERE e.user_id=lc.user_id AND e.status='active' AND c.school_id=s.id)) accuracy
   FROM school_schools s ORDER BY completions DESC,s.created_at DESC`,[start,start]),
  db.query(`SELECT COUNT(*) submitted,COUNT(DISTINCT user_id) learners,
   ROUND(AVG(CASE WHEN max_score>0 THEN score/max_score*100 END),1) accuracy
   FROM school_assessment_attempts WHERE submitted_at>=?`,[start]),
  db.query(`SELECT l.status,COUNT(*) count FROM school_lessons l GROUP BY l.status ORDER BY count DESC`),
  db.query(`SELECT l.id,l.title_ar,l.title_en,COUNT(*) completions,COUNT(DISTINCT lc.user_id) learners,ROUND(AVG(lc.score)*100,1) accuracy
   FROM school_lesson_completions lc JOIN school_lessons l ON l.id=lc.lesson_id WHERE lc.completed_at>=?
   GROUP BY l.id,l.title_ar,l.title_en ORDER BY completions DESC,l.id LIMIT 10`,[start])
 ]);
 const rows = results.map(([r])=>r.map(numeric));
 return {days,start_date:start,end_date:now.toISOString().slice(0,10),generated_at:now.toISOString(),
  totals:rows[0][0],activity:rows[1][0],trend:fillTrend(rows[2],days,now),grades:rows[3],subjects:rows[4],
  schools:rows[5],exams:rows[6][0],publication:rows[7],top_lessons:rows[8]};
}
module.exports = { report, periodDays, fillTrend };
