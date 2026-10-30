const db = require('../../config/database');

function bookKey(a) {
  return a.marketplace_book_id ? `book:${a.marketplace_book_id}`
    : a.grade_id && a.subject_id ? `curriculum:${a.grade_id}:${a.subject_id}` : null;
}
function bookKeys(a, books) {
  const key=bookKey(a);
  if (!key) return [];
  if (a.marketplace_book_id) return books.filter(b=>b.key===key).map(b=>b.key);
  return books.filter(b=>b.key===key || (b.kind==='purchased' && b.grade_id===a.grade_id && b.subject_id===a.subject_id)).map(b=>b.key);
}
function eligible(a, books) { return bookKeys(a,books).length>0; }
async function catalog(userId, lang = 'ar') {
  const col = ['ar', 'ku'].includes(lang) ? lang : 'en';
  const [curriculum] = await db.query('SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1', [userId]);
  const books = [];
  if (curriculum.length) {
    const c = curriculum[0];
    const [subjects] = await db.query(`SELECT DISTINCT s.id, COALESCE(NULLIF(s.name_${col}, ''), s.name_en, s.name_ar, s.code) AS title
      FROM school_terms t JOIN school_subjects s ON s.id = t.subject_id
      WHERE t.grade_id = ? AND (t.branch_id IS NULL OR t.branch_id <=> ?)`, [c.grade_id, c.branch_id]);
    for (const s of subjects) books.push({ key: `curriculum:${c.grade_id}:${s.id}`, title: s.title, grade_id: c.grade_id, subject_id: s.id, kind: 'curriculum' });
  }
  const gradeId=curriculum[0]?.grade_id;
  const imported=gradeId ? await require('./schoolLibraryService').books(userId,gradeId) : [];
  for (const b of imported) {
    if (b.grade_id!==gradeId || !b.subject_id) continue;
    books.push({key:`book:${b.id}`,title:b['title_'+col]||b.title_ar||b.title_en,grade_id:b.grade_id,subject_id:b.subject_id,kind:'purchased'});
  }
  return books;
}
async function assertAccess(userId, assessment) {
  if (!assessment || !eligible(assessment, await catalog(userId))) {
    throw Object.assign(new Error('هذا الامتحان غير متاح ضمن كتبك ومرحلتك الدراسية'), { status: 403 });
  }
}
module.exports = { bookKey, bookKeys, eligible, catalog, assertAccess };
