-- 009_school_track_course.sql
-- learning_progress.course_id is NOT NULL with an FK to courses(id), so a
-- student who only ever uses the school/adventure track could not have a
-- learning_progress row at all — which meant every XP award to them was
-- silently dropped (both here and in the school lesson-finish route).
-- Seed the school track as a real course so those rows can exist.

INSERT INTO `courses` (id, language, name, description, icon, level, is_published, is_free, price, currency, version)
SELECT 'school', 'Multi', 'School Curriculum', 'Grade-level school curriculum: books, units and mastery gates.', '🎓', 'All', 1, 1, 0.00, 'USD', 1
WHERE NOT EXISTS (SELECT 1 FROM (SELECT id FROM `courses` WHERE id = 'school') AS existing);
