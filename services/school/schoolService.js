const db = require('../../config/database');
const { pickColumns, setClause } = require('../../utils/safeColumns');
const crypto = require('crypto');
const uuid = () => crypto.randomUUID();

// ── Schools ──
async function listSchools() {
  const [rows] = await db.query(
    'SELECT s.*, (SELECT COUNT(*) FROM school_classes c WHERE c.school_id = s.id) AS class_count, ' +
    '(SELECT COUNT(*) FROM school_enrollments e JOIN school_classes c ON c.id = e.class_id WHERE c.school_id = s.id) AS student_count ' +
    'FROM school_schools s ORDER BY s.created_at DESC'
  );
  return rows;
}

async function getSchool(id) {
  const [rows] = await db.query('SELECT * FROM school_schools WHERE id = ? LIMIT 1', [id]);
  if (!rows.length) return null;
  const [classes] = await db.query(
    'SELECT c.*, u.username AS teacher_username, ' +
    '(SELECT COUNT(*) FROM school_enrollments e WHERE e.class_id = c.id) AS student_count ' +
    'FROM school_classes c LEFT JOIN users u ON u.id = c.teacher_id WHERE c.school_id = ? ORDER BY c.created_at ASC',
    [id]
  );
  return { ...rows[0], classes };
}

async function createSchool(d) {
  const id = d.id || uuid();
  await db.query(
    'INSERT INTO school_schools (id, name_ar, name_en, city, governorate, contact_name, contact_phone, settings_json, status) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, d.name_ar || d.name_en, d.name_en, d.city || null, d.governorate || null,
     d.contact_name || null, d.contact_phone || null,
     d.settings_json ? JSON.stringify(d.settings_json) : null, d.status || 'trial']
  );
  return getSchool(id);
}

async function updateSchool(id, d) {
  const cols = await pickColumns('school_schools', d, ['classes']);
  if (cols.length) {
    const sets = setClause(cols);
    const vals = cols.map(c => c === 'settings_json' && d[c] != null ? JSON.stringify(d[c]) : d[c]);
    await db.query('UPDATE school_schools SET ' + sets + ' WHERE id = ?', [...vals, id]);
  }
  return getSchool(id);
}

async function deleteSchool(id) {
  const [r] = await db.query('DELETE FROM school_schools WHERE id = ?', [id]);
  return r.affectedRows > 0;
}

// ── Classes ──
async function listClasses(schoolId) {
  const [rows] = await db.query(
    'SELECT c.*, u.username AS teacher_username, s.name_en AS school_name, ' +
    '(SELECT COUNT(*) FROM school_enrollments e WHERE e.class_id = c.id) AS student_count ' +
    'FROM school_classes c JOIN school_schools s ON s.id = c.school_id ' +
    'LEFT JOIN users u ON u.id = c.teacher_id ' +
    (schoolId ? 'WHERE c.school_id = ? ' : '') +
    'ORDER BY c.created_at DESC',
    schoolId ? [schoolId] : []
  );
  return rows;
}

async function getClass(id) {
  const [rows] = await db.query(
    'SELECT c.*, u.username AS teacher_username, s.name_en AS school_name ' +
    'FROM school_classes c JOIN school_schools s ON s.id = c.school_id ' +
    'LEFT JOIN users u ON u.id = c.teacher_id WHERE c.id = ? LIMIT 1', [id]
  );
  if (!rows.length) return null;
  const [students] = await db.query(
    'SELECT e.id AS enrollment_id, e.user_id, e.enrolled_at, e.status, u.username, u.email ' +
    'FROM school_enrollments e JOIN users u ON u.id = e.user_id WHERE e.class_id = ? ORDER BY u.username',
    [id]
  );
  return { ...rows[0], students };
}

async function createClass(d) {
  const id = d.id || uuid();
  await db.query(
    'INSERT INTO school_classes (id, school_id, grade_id, branch_id, name, teacher_id) VALUES (?, ?, ?, ?, ?, ?)',
    [id, d.school_id, d.grade_id, d.branch_id || null, d.name, d.teacher_id || null]
  );
  return getClass(id);
}

async function updateClass(id, d) {
  const cols = await pickColumns('school_classes', d, ['students']);
  if (cols.length) {
    const sets = setClause(cols);
    const vals = cols.map(c => d[c]);
    await db.query('UPDATE school_classes SET ' + sets + ' WHERE id = ?', [...vals, id]);
  }
  return getClass(id);
}

async function deleteClass(id) {
  const [r] = await db.query('DELETE FROM school_classes WHERE id = ?', [id]);
  return r.affectedRows > 0;
}

// ── Enrollments ──
async function enrollUser(classId, userIdentifier) {
  // Accept userId (int), email, or username
  let userId = null;
  if (/^\d+$/.test(String(userIdentifier))) {
    userId = Number(userIdentifier);
  } else {
    const [u] = await db.query('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1', [userIdentifier, userIdentifier]);
    if (!u.length) throw new Error('User not found: ' + userIdentifier);
    userId = u[0].id;
  }
  const id = uuid();
  await db.query(
    'INSERT INTO school_enrollments (id, class_id, user_id, status) VALUES (?, ?, ?, "active") ' +
    'ON DUPLICATE KEY UPDATE status = "active"',
    [id, classId, userId]
  );
  return { ok: true, class_id: classId, user_id: userId };
}

async function unenrollUser(enrollmentId) {
  const [r] = await db.query('DELETE FROM school_enrollments WHERE id = ?', [enrollmentId]);
  return r.affectedRows > 0;
}

// ── Teacher view ──
async function myClasses(teacherId) {
  const [rows] = await db.query(
    'SELECT c.*, s.name_en AS school_name, ' +
    '(SELECT COUNT(*) FROM school_enrollments e WHERE e.class_id = c.id) AS student_count ' +
    'FROM school_classes c JOIN school_schools s ON s.id = c.school_id ' +
    'WHERE c.teacher_id = ? ORDER BY c.created_at DESC',
    [teacherId]
  );
  return rows;
}

async function classProgress(classId) {
  const [students] = await db.query(
    'SELECT e.user_id, u.username, ' +
    'COALESCE((SELECT SUM(is_correct) FROM school_attempts a WHERE a.user_id = e.user_id), 0) AS total_correct, ' +
    'COALESCE((SELECT COUNT(*) FROM school_attempts a WHERE a.user_id = e.user_id), 0) AS total_attempts, ' +
    'COALESCE((SELECT COUNT(*) FROM school_mastery_states m WHERE m.user_id = e.user_id AND m.state = "mastered"), 0) AS skills_mastered, ' +
    'COALESCE((SELECT COUNT(*) FROM school_mastery_states m WHERE m.user_id = e.user_id), 0) AS skills_touched ' +
    'FROM school_enrollments e JOIN users u ON u.id = e.user_id WHERE e.class_id = ? ORDER BY u.username',
    [classId]
  );
  return students.map(s => ({
    ...s,
    accuracy: s.total_attempts > 0 ? Math.round((Number(s.total_correct) / Number(s.total_attempts)) * 100) : 0,
  }));
}

// ── Analytics ──
async function schoolAnalytics(schoolId) {
  const [overview] = await db.query(
    'SELECT ' +
    '(SELECT COUNT(*) FROM school_classes WHERE school_id = ?) AS classes, ' +
    '(SELECT COUNT(*) FROM school_enrollments e JOIN school_classes c ON c.id = e.class_id WHERE c.school_id = ?) AS students, ' +
    '(SELECT COUNT(*) FROM school_attempts a JOIN school_enrollments e ON e.user_id = a.user_id JOIN school_classes c ON c.id = e.class_id WHERE c.school_id = ?) AS total_attempts, ' +
    '(SELECT SUM(a.is_correct) FROM school_attempts a JOIN school_enrollments e ON e.user_id = a.user_id JOIN school_classes c ON c.id = e.class_id WHERE c.school_id = ?) AS total_correct',
    [schoolId, schoolId, schoolId, schoolId]
  );
  const o = overview[0] || {};
  return {
    classes: Number(o.classes || 0),
    students: Number(o.students || 0),
    total_attempts: Number(o.total_attempts || 0),
    total_correct: Number(o.total_correct || 0),
    accuracy: Number(o.total_attempts) > 0 ? Math.round((Number(o.total_correct) / Number(o.total_attempts)) * 100) : 0,
  };
}

module.exports = {
  listSchools, getSchool, createSchool, updateSchool, deleteSchool,
  listClasses, getClass, createClass, updateClass, deleteClass,
  enrollUser, unenrollUser,
  myClasses, classProgress, schoolAnalytics,
};
