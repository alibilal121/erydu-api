-- New-user setup: school status, weekly word goal, and the level a learner starts each language at.
-- Safe to run twice (MariaDB ADD COLUMN IF NOT EXISTS).
ALTER TABLE users ADD COLUMN IF NOT EXISTS school_mode VARCHAR(10) NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS weekly_word_goal INT NULL;
ALTER TABLE user_courses ADD COLUMN IF NOT EXISTS start_level VARCHAR(12) NULL;
ALTER TABLE user_courses ADD COLUMN IF NOT EXISTS placement_score TINYINT NULL;

-- Existing users who already picked a grade are school students; everyone else is left unset (asked once).
UPDATE users u JOIN school_student_curriculum c ON c.user_id = u.id SET u.school_mode = 'student' WHERE u.school_mode IS NULL;
