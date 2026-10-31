// services/adventure/unitsService.js
//
// Returns the units (chapters) of a book, with per-user progress attached.
// Used by the adventure map to display a book's structure instead of a
// flat list of books.

const db = require('../../config/database');

const Units = {
  async getForBook(bookId, userId) {
    // SUBJECT-GROUP-MARKER
    // Two modes:
    //   (1) bookId is an adventure_location id → legacy per-term book
    //   (2) bookId is a subject id (e.g. 'sub-chemistry') → merge all
    //       terms of that subject for the student's grade into one "book"

    let book = null;
    let termIds = [];

    // Try as adventure_location first
    const [books] = await db.query(
      `SELECT al.id, al.term_id, al.title_ar, al.title_en, al.accent_color,
              al.grade_id, al.subject_id,
              ss.code AS subject_code
         FROM adventure_locations al
         LEFT JOIN school_subjects ss ON ss.id = al.subject_id
        WHERE al.id = ? LIMIT 1`,
      [bookId]
    );

    if (books.length) {
      book = books[0];
      if (book.term_id) termIds = [book.term_id];
    } else {
      // Assume it's a subject id — find all terms for that subject + student's grade
      const [curr] = await db.query(
        'SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1',
        [userId]
      );
      const gradeId = curr.length ? curr[0].grade_id : null;
      const branchId = curr.length ? curr[0].branch_id : null;
      if (!gradeId) return null;

      const [terms] = await db.query(
        `SELECT t.id AS term_id, t.code AS term_code,
                s.name_ar, s.name_en, s.code AS subject_code, s.color AS accent_color
           FROM school_terms t
           JOIN school_subjects s ON s.id = t.subject_id
          WHERE t.grade_id = ? AND t.subject_id = ? AND (t.branch_id IS NULL OR t.branch_id = ?)
          ORDER BY t.code`,
        [gradeId, bookId, branchId]
      );
      if (!terms.length) return null;

      book = {
        id: bookId,
        title_ar: terms[0].name_ar,
        title_en: terms[0].name_en,
        subject_code: terms[0].subject_code,
        accent_color: terms[0].accent_color,
      };
      termIds = terms.map(t => t.term_id);
    }

    // No terms → empty units
    if (!termIds.length) {
      return {
        book_id: book.id,
        title_en: book.title_en,
        title_ar: book.title_ar,
        subject_code: book.subject_code,
        accent_color: book.accent_color,
        units: [],
      };
    }

    // 2. Units across ALL terms
    const phT = termIds.map(() => '?').join(',');
    const [units] = await db.query(
      `SELECT id, code, title_ar, title_en, title_ku,
              description, icon_url, rank_order, term_id
         FROM school_units
        WHERE term_id IN (${phT})
        ORDER BY term_id ASC, rank_order ASC, created_at ASC`,
      termIds
    );

    // 3. Lessons in those units
    let lessons = [];
    if (units.length) {
      const phU = units.map(() => '?').join(',');
      [lessons] = await db.query(
        `SELECT id, unit_id, code, title_ar, title_en, rank_order
           FROM school_lessons
          WHERE unit_id IN (${phU}) AND status = 'published'
          ORDER BY unit_id, rank_order ASC`,
        units.map(u => u.id)
      );
    }

    // 4. Completed lessons for this user
    let completedIds = new Set();
    if (lessons.length) {
      const phL = lessons.map(() => '?').join(',');
      const [attempts] = await db.query(
        `SELECT lesson_id FROM lesson_attempts
          WHERE user_id = ? AND completed = 1 AND lesson_id IN (${phL})`,
        [userId, ...lessons.map(l => l.id)]
      );
      completedIds = new Set(attempts.map(a => a.lesson_id));
    }

    // 5. Assemble
    const unitMap = units.map(u => ({
      id: u.id,
      code: u.code,
      title_ar: u.title_ar,
      title_en: u.title_en,
      description: u.description,
      icon_url: u.icon_url,
      rank_order: u.rank_order,
      term_id: u.term_id,
      lesson_count: 0,
      completed_count: 0,
      locked: false,
      current: false,
      lessons: [],
    }));
    const byId = Object.fromEntries(unitMap.map(u => [u.id, u]));

    for (const l of lessons) {
      const u = byId[l.unit_id];
      if (!u) continue;
      u.lessons.push({
        id: l.id,
        code: l.code,
        title_ar: l.title_ar,
        title_en: l.title_en,
        rank_order: l.rank_order,
        completed: completedIds.has(l.id),
      });
      u.lesson_count += 1;
      if (completedIds.has(l.id)) u.completed_count += 1;
    }

    // 6. Progression — everything unlocked (no cross-term lock)
    let foundCurrent = false;
    for (const u of unitMap) {
      u.locked = false;
      const done = u.lesson_count > 0 && u.completed_count >= u.lesson_count;
      if (!foundCurrent && !done) {
        u.current = true;
        foundCurrent = true;
      }
    }

    return {
      book_id: book.id,
      title_en: book.title_en,
      title_ar: book.title_ar,
      subject_code: book.subject_code,
      accent_color: book.accent_color,
      units: unitMap,
    };
  },
};

module.exports = { Units };
