# Curriculum tree integrity rules — repository review (updated 2026-10-10)

Agent: school-curriculum-architect  
Task: #105 — validate the curriculum tree for gaps and orphans  
Status: repository-only report; no SQL or seed/import script was executed.

## Scope and sources inspected

- `AGENTS.md`, `docs/agents/SCHEDULE.md`, `docs/agents/scopes.json`, `docs/agents/OWNERSHIP.md`, `docs/agents/FEATURES.md` (F7), and the school-curriculum-architect role block in `docs/agents/AGENT-PROMPTS.md`.
- `migrations/000_baseline_schema.sql` (structure-only baseline; the file says it matches `docs/database-schema.sql`).
- `services/school/curriculumService.js`, `services/school/studentService.js`, `services/school/schoolService.js`, `routes/school/curriculumAdminRoutes.js`, `routes/school/curriculumPublicRoutes.js`, and `routes/school/schoolAdminRoutes.js`.
- `seed/school/01_core_curriculum.sql`, `seed/school/03_iraq_curriculum.js`, `seed/school/04_correct_units.js`, `seed-all-grades.js`, `seed-g1-all-subjects.js`, and the school lesson build/audit scripts.
- The proposal-table shape in the existing Grade 7 Science structure draft on an agent branch. No canonical curriculum-tree import bundle/parser was found on `main`; the item-bank CSV importer is a different format.
- The related `school-skill-graph`, `bridge-school-language`, and `lang-level-mapper` report directories were not present on `main` when checked.

## Rule review: rule / enforced where / gap

| Rule | Enforced where | Gap / verification |
|---|---|---|
| Every grade has a stage | Baseline schema: `school_grades.stage_id` is NOT NULL and references `school_stages(id)` with ON DELETE CASCADE. | The FK prevents a missing stage reference in a conforming database. Actual live rows are not verified. |
| Subjects are assigned to grades through terms | `school_subjects` is a shared catalogue; `school_terms` links a grade and subject. | There is no direct grade FK on subjects. A subject with no terms may be unused rather than an orphan; report it for owner interpretation. |
| Every term has a grade and subject | Baseline schema: `school_terms.grade_id` and `subject_id` are NOT NULL FKs with ON DELETE CASCADE. Unique key `(grade_id, subject_id, code)`. | Structural references and duplicate term codes are constrained by the baseline schema. Live rows and applied-schema parity are not verified. |
| Every unit has a term | Baseline schema: `school_units.term_id` is NOT NULL and FK `fk_units_term` uses ON DELETE CASCADE. | The FK should prevent orphan units. There is no UNIQUE key on `(term_id, code)`, so duplicate unit codes within a term are possible. |
| A lesson belongs to a unit or is explicitly supported as a direct-term lesson | Baseline schema permits nullable `school_lessons.unit_id`; it requires `term_id` but defines no FK for `school_lessons.term_id`. The unit FK uses ON DELETE CASCADE. | **Important inconsistency.** Learner `studentService.subjectTree` supports direct-term lessons when `unit_id IS NULL`; admin `curriculumService.getGradeTree` and filtered `Lessons.list` traverse through units, so direct-term lessons can be omitted from admin views. |
| Admin lesson creation satisfies required schema columns | `curriculumService.Lessons.create` inserts `id`, `unit_id`, `code`, `estimated_minutes`, `rank_order`, and `status`, but omits `term_id` and `title_ar`. The baseline `school_lessons` table requires both as NOT NULL and gives neither a default. | **Potential write-path/schema mismatch.** The create call may fail against a database matching the baseline. Applied/live schema parity is not verified; no API call or write was attempted. |
| A lesson's term agrees with its unit's term | `studentService.subjectTree` selects by `school_lessons.term_id` and separately loads units by `school_units.term_id`; admin tree traversal follows the unit's term. | No FK or service invariant ties `school_lessons.term_id` to `school_units.term_id`. A mismatch can make a lesson appear in one path and disappear from another. |
| Lesson term references stay valid on term deletion | `school_terms` cascades to units; units cascade to unit-attached lessons. | Because `school_lessons.term_id` has no FK in the baseline schema, direct-term lessons are not protected by that cascade chain and can remain after their term is deleted. Do not run destructive seed or delete scripts to test this. |
| Node codes are unique at their intended scope | Grades have a unique `code`; subjects have a unique `code`; terms have unique `(grade_id, subject_id, code)`. | Units have no unique `(term_id, code)`; lessons have no unique `(unit_id, code)` or global unique `code`. Application-level conventions do not replace a database constraint. |
| Ordering is deterministic and consistent | Grades, terms, units, and lessons store `rank_order`; service queries sort by it. | No constraint or service validation requires unique or contiguous ranks. The repository does not define whether sequences start at 0 or 1, so a gap must not be called invalid until the owner sets the convention. |
| Published lesson snapshots are consistent | `Lessons.publish` copies `content_json` to `content_json_published` and sets status/published time. `unpublish` keeps the snapshot. `computeLessonStatus` normalizes JSON before comparing snapshots. | This is content-state handling, not tree validation. Live snapshot consistency is not verified; raw SQL text comparison can flag formatting-only differences. |
| Deletes preserve intended curriculum history | `deleteRow` issues a direct DELETE; the baseline FK chain cascades grade → term → unit → unit-attached lesson. | Deleting a parent can delete descendants, including published lessons. The agent must never perform these deletes. Confirm policy and take an owner-led review before any data operation. |

## Seed and import observations

- `seed/school/01_core_curriculum.sql` declares the core stage/grade/branch/subject structure, including 12 grades. It is an upsert-style seed, not evidence of current live contents.
- `seed/school/03_iraq_curriculum.js` inserts stages, grades, subjects, terms, and units; it generates two terms per grade/subject and four units per term in its generic generation path. This script writes to the database and was **not run**.
- `seed/school/04_correct_units.js` deletes existing units for the terms it processes and inserts replacement units. Because unit deletion cascades to attached lessons in the baseline schema, this script is destructive and was **not run**.
- `seed-all-grades.js` and `seed-g1-all-subjects.js` insert and publish starter lessons but omit `school_lessons.term_id`; the baseline schema requires it with no default. They do include `title_ar`. Against a database matching the baseline, the insert is expected to fail on the missing required `term_id`. Neither script was run, and applied/live schema parity is not verified.
- `curriculumService.Lessons.create` also omits both required baseline columns `term_id` and `title_ar`. Treat this as a high-priority source/schema compatibility issue for the API owner to verify; this report-only task made no code or schema change.
- The Grade 7 Science draft on an agent branch uses a Markdown table whose rows are marked `proposal`; it is a planning representation, not a verified machine-importable curriculum-tree bundle. The inspected admin routes expose CRUD endpoints. The available `bulkImportService.js` is for assessment/item-bank CSV rows, not for the school grade/subject/term/unit tree. Do not pass the proposal table to an importer without an owner-approved format.

## Proposed read-only SQL checks

These are for the owner to run against an approved database connection. **This agent did not execute them.** Column names were checked against the baseline schema; applied/live schema parity is not verified.

### 1. Direct-term lessons (no unit)

```sql
SELECT l.id, l.term_id, l.code, l.rank_order, l.status
FROM school_lessons l
WHERE l.unit_id IS NULL
ORDER BY l.term_id, l.rank_order, l.id;
```

Interpretation: review every row against the product's intended direct-term lesson policy. Do not automatically classify all rows as bad; the learner tree contains explicit support for this legacy shape.

### 2. Lessons whose stored term disagrees with their unit's term

```sql
SELECT l.id, l.code, l.term_id AS lesson_term_id,
       l.unit_id, u.term_id AS unit_term_id, l.status
FROM school_lessons l
JOIN school_units u ON u.id = l.unit_id
WHERE l.term_id IS NULL OR l.term_id <> u.term_id
ORDER BY l.term_id, u.term_id, l.id;
```

### 3. Lessons whose term reference has no matching term

```sql
SELECT l.id, l.term_id, l.unit_id, l.code, l.status
FROM school_lessons l
LEFT JOIN school_terms t ON t.id = l.term_id
WHERE t.id IS NULL;
```

### 4. Orphan units (expected to be prevented by the FK)

```sql
SELECT u.id, u.term_id, u.code
FROM school_units u
LEFT JOIN school_terms t ON t.id = u.term_id
WHERE t.id IS NULL;
```

### 5. Terms with a missing grade or subject (expected to be prevented by FKs)

```sql
SELECT t.id, t.code, t.grade_id, t.subject_id
FROM school_terms t
LEFT JOIN school_grades g ON g.id = t.grade_id
LEFT JOIN school_subjects s ON s.id = t.subject_id
WHERE g.id IS NULL OR s.id IS NULL;
```

### 6. Grades with a missing stage (expected to be prevented by the FK)

```sql
SELECT g.id, g.code, g.stage_id
FROM school_grades g
LEFT JOIN school_stages st ON st.id = g.stage_id
WHERE st.id IS NULL;
```

### 7. Empty parents / unused catalogue entries

```sql
-- Grades with no terms
SELECT g.id, g.code
FROM school_grades g
LEFT JOIN school_terms t ON t.grade_id = g.id
WHERE t.id IS NULL;

-- Subjects with no terms (review as unused catalogue entries, not automatically orphans)
SELECT s.id, s.code
FROM school_subjects s
LEFT JOIN school_terms t ON t.subject_id = s.id
WHERE t.id IS NULL;

-- Terms with no units
SELECT t.id, t.grade_id, t.subject_id, t.code
FROM school_terms t
LEFT JOIN school_units u ON u.term_id = t.id
WHERE u.id IS NULL;

-- Terms with no lessons through either a unit or the supported direct-term path
SELECT t.id, t.grade_id, t.subject_id, t.code
FROM school_terms t
LEFT JOIN school_units u ON u.term_id = t.id
LEFT JOIN school_lessons direct_l
  ON direct_l.term_id = t.id AND direct_l.unit_id IS NULL
LEFT JOIN school_lessons unit_l
  ON unit_l.unit_id = u.id
WHERE direct_l.id IS NULL AND unit_l.id IS NULL;

-- Units with no lessons
SELECT u.id, u.term_id, u.code
FROM school_units u
LEFT JOIN school_lessons l ON l.unit_id = u.id
WHERE l.id IS NULL;
```

### 8. Duplicate unit/lesson codes within the intended parent scope

```sql
SELECT term_id, code, COUNT(*) AS n
FROM school_units
GROUP BY term_id, code
HAVING COUNT(*) > 1;

SELECT unit_id, code, COUNT(*) AS n
FROM school_lessons
WHERE unit_id IS NOT NULL
GROUP BY unit_id, code
HAVING COUNT(*) > 1;

SELECT term_id, code, COUNT(*) AS n
FROM school_lessons
WHERE unit_id IS NULL
GROUP BY term_id, code
HAVING COUNT(*) > 1;
```

### 9. Duplicate ranks within parents

```sql
SELECT 'grade' AS node_type, stage_id AS parent_id, rank_order, COUNT(*) AS n
FROM school_grades
GROUP BY stage_id, rank_order
HAVING COUNT(*) > 1
UNION ALL
SELECT 'term', CONCAT(grade_id, ':', subject_id), rank_order, COUNT(*)
FROM school_terms
GROUP BY grade_id, subject_id, rank_order
HAVING COUNT(*) > 1
UNION ALL
SELECT 'unit', term_id, rank_order, COUNT(*)
FROM school_units
GROUP BY term_id, rank_order
HAVING COUNT(*) > 1;
```

Lesson ranks need separate parent keys: a unit-attached lesson's parent is its unit, while a legacy direct-term lesson's parent is its term. This avoids splitting the same unit's lessons into separate groups when a bad `term_id` mismatch exists.

```sql
SELECT 'unit-lesson' AS node_type, unit_id AS parent_id, rank_order, COUNT(*) AS n
FROM school_lessons
WHERE unit_id IS NOT NULL
GROUP BY unit_id, rank_order
HAVING COUNT(*) > 1
UNION ALL
SELECT 'direct-term-lesson', CONCAT('term:', term_id), rank_order, COUNT(*)
FROM school_lessons
WHERE unit_id IS NULL
GROUP BY term_id, rank_order
HAVING COUNT(*) > 1;
```

### 10. Inspect actual ordered rank sequences before deciding whether gaps are defects

```sql
SELECT stage_id, id, code, rank_order
FROM school_grades
ORDER BY stage_id, rank_order, id;

SELECT grade_id, subject_id, id, code, rank_order
FROM school_terms
ORDER BY grade_id, subject_id, rank_order, id;

SELECT term_id, id, code, rank_order
FROM school_units
ORDER BY term_id, rank_order, id;

SELECT unit_id, term_id, id, code, rank_order
FROM school_lessons
ORDER BY term_id, unit_id, rank_order, id;
```

The owner should decide the numbering base and whether ranks must be contiguous before treating a numeric gap as a defect.

### 11. Published lessons missing a snapshot or with a draft/snapshot mismatch

```sql
SELECT id, code, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND (content_json_published IS NULL OR content_json IS NULL);

SELECT id, code, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND content_json_published IS NOT NULL
  AND content_json IS NOT NULL
  AND content_json <> content_json_published;
```

The second query compares stored text and can produce formatting-only differences. The service normalizes JSON before computing its status; this SQL is a triage list, not a definitive status verdict.

## Ranked recommendations

1. **High — settle the lesson-parent contract.** Decide whether direct-term lessons are a supported curriculum shape. If supported, align admin tree views and integrity checks with the public tree. If unsupported, plan a reviewed migration of affected lessons into units before enforcing a non-null `unit_id`; do not change published content automatically.
2. **High — verify the dual term references.** Add a repeatable read-only check for lesson/unit term mismatches and missing lesson terms. If schema changes are approved, route them to `db-migrations`; this agent must not change migrations.
3. **High — review deletion semantics.** The current cascade chain deletes unit-attached lessons when parent units/terms/grades are deleted, while direct-term lessons lack a term FK. Keep all deletion and migration work owner-controlled.
4. **Medium — define identity rules.** If unit and lesson codes are identifiers, consider constraints for `(term_id, code)` and `(unit_id, code)` after checking existing duplicates.
5. **Medium — define rank numbering.** Decide whether rank values are 0- or 1-based and whether contiguity is required, then implement matching validation and reports.
6. **Medium — audit publication snapshots separately.** Structural validity and publish-state consistency are different checks; neither proves the other.

## Verification limits

- Repository source and baseline schema were rechecked on `main` on 2026-10-10; the report is on `agent/school-curriculum-architect/tree-rules-2026-10-09`.
- Live database rows, exact live counts, applied-schema parity, and live API behavior: **not verified**.
- SQL checks, seed scripts, importer, CI, and tests: **not run**. The lesson create/seed column mismatch is a source-level inference against the baseline schema, not a reproduced runtime failure.
- Production state and student/user data: **not accessed**.
- No code, schema, curriculum content, or published data was changed.
