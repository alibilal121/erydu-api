-- Existing Spanish course only. Preserve course id/progress. Rerun safe.
SET NAMES utf8mb4;
START TRANSACTION;
UPDATE courses SET name='Spanish A1 — Beginner', name_target='Español A1 — Acceso'
WHERE id='spanish-explorer' AND name='Spanish A1 — Acceso' AND (name_target IS NULL OR name_target='');
SELECT ROW_COUNT() AS spanish_course_titles_changed;
COMMIT;
