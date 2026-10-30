-- Keep all user-course enrollments; track each course's most recent activation.
-- This supports last-used course per language across web and Flutter.
ALTER TABLE user_courses
  ADD COLUMN IF NOT EXISTS last_active_at DATETIME NULL DEFAULT NULL AFTER enrolled_at;
UPDATE user_courses SET last_active_at = enrolled_at WHERE last_active_at IS NULL;
