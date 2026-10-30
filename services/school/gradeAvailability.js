'use strict';
const db = require('../../config/database');
async function isActive(gradeId) {
  const [rows] = await db.query('SELECT is_active FROM school_grades WHERE id=? LIMIT 1', [gradeId]);
  return rows.length > 0 && Number(rows[0].is_active) === 1;
}
async function assertActive(gradeId) {
  if (!await isActive(gradeId)) throw Object.assign(new Error('هذا الصف غير متاح حاليًا.'), { status: 409, code: 'GRADE_DISABLED' });
}
async function assertBranchActive(gradeId, branchId) {
  const [rows] = await db.query('SELECT id,is_active FROM school_branches WHERE grade_id=?', [gradeId]);
  if (!rows.length && !branchId) return;
  if (!rows.some(r => r.id === branchId && Number(r.is_active) === 1)) {
    throw Object.assign(new Error('هذا الفرع غير متاح حاليًا.'), {status:409,code:'BRANCH_DISABLED'});
  }
}
module.exports = { isActive, assertActive, assertBranchActive };
