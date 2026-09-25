# School Curriculum Track

Parallel to the language-learning track. **Never touches** courses/units/lessons/exercises.

## Folder map
- `curriculumAdminRoutes.js` — `/admin/curriculum/*` (stages → skills → items)
- `curriculumPublicRoutes.js` — `/school/curriculum/*` (read-only for students)
- `skillRoutes.js`             — skills + prerequisite edges
- `itemRoutes.js`              — item CRUD + distractor + misconception
- `templateRoutes.js`          — JSON Schema templates
- `attemptRoutes.js`           — `/school/attempts` (event log)
- `masteryRoutes.js`           — `/school/mastery/me`
- `reviewRoutes.js`            — `/school/review/due`
- `assessmentRoutes.js`        — mock exams
- `bundleRoutes.js`            — publish + delta sync
- `schoolAdminRoutes.js`       — schools/classes/enrollments

## Data model
See `migrations/005_school_curriculum.sql` — 30 tables, all prefixed `school_`.

## Isolation guarantee
- No `ALTER` on existing tables
- No FK to language tables (except `users.id` for auth)
- Rollback = `DROP TABLE school_*` — existing app unaffected

## Build order
1. Curriculum CRUD (stages → grades → subjects → terms → units → lessons)
2. Skills + prerequisites
3. Template schemas
4. Items + distractors + misconceptions
5. Attempts + mastery job
6. SRS scheduler
7. Student UI (web + Flutter)
8. Mock exams
9. Publish bundles
10. Schools + classes
