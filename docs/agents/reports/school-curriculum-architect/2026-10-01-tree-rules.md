# Curriculum tree integrity rules — repository review (2026-10-09)

Agent: school-curriculum-architect  
Task: #105 — validate the curriculum tree for gaps and orphans  
Status: repository-only report; no SQL, seed, import, or publish operation was executed.

## Scope and sources inspected

- `AGENTS.md`, `docs/agents/SCHEDULE.md`, `docs/agents/scopes.json`, `docs/agents/OWNERSHIP.md`, `docs/agents/FEATURES.md` (F7), and the `school-curriculum-architect` role block in `docs/agents/AGENT-PROMPTS.md`.
- `migrations/000_baseline_schema.sql` and `docs/database-schema.sql`. The baseline migration states that it is a structure-only export from 2026-09-26 and matches the schema snapshot.
- `services/school/curriculumService.js`, `services/school/studentService.js`, `services/school/schoolService.js`, `services/school/bulkImportService.js`, `routes/school/curriculumAdminRoutes.js`, `routes/school/curriculumPublicRoutes.js`, and `routes/school/schoolAdminRoutes.js`.
- `seed/school/01_core_curriculum.sql`, `seed/school/02_i18n_seed.sql`, `seed/school/03_iraq_curriculum.js`, `seed/school/04_correct_units.js`, `seed-all-grades.js`, and `seed-g1-all-subjects.js`.
- The Grade 7 Science proposal table on an agent branch. No canonical machine-importable curriculum-tree bundle/parser was found in the inspected `main` sources. The inspected `bulkImportService.js` is an assessment/item-bank CSV importer, not a grade/subject/term/unit tree importer.
- Expected `current-state.md` paths for `school-skill-graph`, `bridge-school-language`, and `lang-level-mapper` returned 404. A complete repository directory listing was not available through the connector, so absence of every possible report in those directories is not independently verified.

## Rule review: rule / enforced where / gap

| Rule | Enforced where | Gap / verification |
|---|---|---|
| Every grade has a stage | Baseline schema: `school_grades.stage_id` is NOT NULL and references `school_stages(id)` with ON DELETE CASCADE. | The FK prevents a missing stage reference in a conforming database. Actual live rows and applied-schema parity are not verified. |
| Subjects are assigned to grades through terms | `school_subjects` is a shared catalogue; `school_terms` links a grade and subject. | There is no direct grade FK on subjects. A subject with no terms may be unused rather than an orphan; review it as a catalogue decision. |
| Every term has a grade and subject | Baseline schema: `school_terms.grade_id` and `subject_id` are NOT NULL FKs with ON DELETE CASCADE. Unique key `(grade_id, subject_id, code)`. | Structural references and duplicate term codes are constrained by the baseline schema. Live rows and applied-schema parity are not verified. |
| A term's optional branch is valid and belongs to the same grade | `school_terms.branch_id` is nullable and indexed. Public subject listing filters branch-specific terms. | The baseline schema does not declare a foreign key from `school_terms.branch_id` to `school_branches.id`, and the schema does not enforce that a branch belongs to the same grade as the term. A stale or cross-grade branch reference is possible unless enforced elsewhere. |
| Every unit has a term | Baseline schema: `school_units.term_id` is NOT NULL and FK `fk_units_term` uses ON DELETE CASCADE. | The FK should prevent orphan units in a conforming database. There is no UNIQUE key on `(term_id, code)`, so duplicate unit codes within a term are possible. |
| A lesson belongs to a unit or is explicitly supported as a direct-term lesson | Baseline schema permits nullable `school_lessons.unit_id`; it also requires `term_id` but does not define an FK for `school_lessons.term_id`. The unit FK uses ON DELETE CASCADE. | The learner `studentService.subjectTree` explicitly supports direct-term lessons when `unit_id IS NULL`. The admin `curriculumService.getGradeTree` and filtered `Lessons.list` traverse lessons through units, so direct-term lessons can be omitted from those views. Decide whether direct-term lessons are a supported contract and align views accordingly. |
| Lesson creation satisfies the schema | The admin `POST /lessons` route calls `Lessons.create`. | **Code/schema mismatch:** the baseline schema requires `school_lessons.term_id NOT NULL`, but `Lessons.create` inserts only `id, unit_id, code, estimated_minutes, rank_order, status` and does not supply `term_id`. On the schema as written, this insert can fail unless a later migration, trigger, or deployed-schema difference supplies a value. Actual applied/live schema is not verified. |
| A lesson's stored term agrees with its unit's term | Learner tree selects lessons by `school_lessons.term_id` and separately loads units by `school_units.term_id`; admin tree traversal follows the unit's term. `Lessons.update` uses generic writable-column updates. | No schema FK or service invariant ties `school_lessons.term_id` to `school_units.term_id`. Updates can change these columns independently. A mismatch can make a lesson appear under one term in the learner tree and another path—or disappear—in the admin tree. |
| Lesson term references stay valid on term deletion | `school_terms` cascades to units; units cascade to unit-attached lessons. | Because `school_lessons.term_id` has no FK in the baseline schema, direct-term lessons are not protected by that cascade chain and can remain after their term is deleted. Do not run destructive seed or delete scripts to test this. |
| Node codes are unique at their intended scope | Grades have a unique `code`; subjects have a unique `code`; terms have unique `(grade_id, subject_id, code)`. | Units have no unique `(term_id, code)`; lessons have no unique `(unit_id, code)` or global unique `code`. Application conventions do not replace a database constraint. |
| Ordering is deterministic and consistent | Grades, terms, units, and lessons store `rank_order`; service queries sort by it. Lesson list order adds `id` as a tie-breaker, while tree queries generally sort by rank only. | No constraint or service validation requires unique or contiguous ranks. Equal rank values can produce ambiguous relative order in some tree queries. The repository does not define whether sequences start at 0 or 1, so a numeric gap must not be called invalid until the owner sets the convention. |
| Admin tree represents the complete F7 hierarchy | F7 describes stages → grades → branches → subjects → terms → units → lessons. `getGradeTree` returns a grade and its active subjects/terms/units/lessons; branch and stage nesting are not included in that response. | The endpoint is grade-scoped rather than a complete F7 tree. Branch-sensitive consumers must use and validate branch-aware paths separately; do not infer branch completeness from this response. |
| Published lesson snapshots are consistent | `Lessons.publish` copies `content_json` to `content_json_published` and sets status/published time. `unpublish` keeps the snapshot. `computeLessonStatus` normalizes JSON before comparing snapshots. | The direct publish endpoint does not check that the stored workflow state is `approved` before publishing. Also, `autoPublishDue` changes status to `published` and clears the schedule but does not copy the draft into `content_json_published` or set `published_at`. A due scheduled lesson can therefore be marked published without a published snapshot. Live snapshot consistency is not verified. |
| Deletes preserve intended curriculum history | `deleteRow` issues a direct DELETE; the baseline FK chain cascades grade → term → unit → unit-attached lesson. | Deleting a parent can delete descendants, including published lessons. The agent must never perform these deletes. Confirm policy and require owner-led review before any data operation. |

## Seed and import observations

- `seed/school/01_core_curriculum.sql` declares the core stage/grade/branch/subject structure, including 12 grades. It is an upsert-style seed, not evidence of current live contents.
- `seed/school/03_iraq_curriculum.js` inserts stages, grades, subjects, terms, and units; its generic generation path creates two terms per grade/subject and four units per term. The core seed uses stage codes `middle`/`secondary` while this generator uses `intermediate`/`preparatory`, so the seed sources disagree on stage codes. This is a source-level conflict, not a claim about live rows.
- `seed/school/04_correct_units.js` deletes existing units for the terms it processes and inserts replacement units. Because unit deletion cascades to attached lessons in the baseline schema, this script is destructive and was **not run**.
- `seed-all-grades.js` and `seed-g1-all-subjects.js` insert and publish starter lessons; neither was run. No live counts or seed effects are claimed.
- The Grade 7 Science draft on an agent branch uses a Markdown table whose rows are marked `proposal`; it is a planning representation, not a verified machine-importable curriculum-tree bundle. The inspected item-bank CSV importer is not suitable for that proposal table. Do not pass it to an importer without an owner-approved format.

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

### 7. Terms with invalid branch references or cross-grade branches

```sql
SELECT t.id, t.code, t.grade_id, t.branch_id, b.grade_id AS branch_grade_id
FROM school_terms t
LEFT JOIN school_branches b ON b.id = t.branch_id
WHERE t.branch_id IS NOT NULL
  AND (b.id IS NULL OR b.grade_id <> t.grade_id);
```

### 8. Empty parents / unused catalogue entries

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

-- Units with no lessons
SELECT u.id, u.term_id, u.code
FROM school_units u
LEFT JOIN school_lessons l ON l.unit_id = u.id
WHERE l.id IS NULL;
```

### 9. Duplicate unit/lesson codes within the intended parent scope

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

-- Direct-term lessons: duplicate codes within a term
SELECT term_id, code, COUNT(*) AS n
FROM school_lessons
WHERE unit_id IS NULL
GROUP BY term_id, code
HAVING COUNT(*) > 1;
```

### 10. Duplicate ranks within parents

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
HAVING COUNT(*) > 1
UNION ALL
SELECT 'lesson', COALESCE(unit_id, CONCAT('term:', term_id)), rank_order, COUNT(*)
FROM school_lessons
GROUP BY unit_id, term_id, rank_order
HAVING COUNT(*) > 1;
```

### 11. Inspect ordered rank sequences before deciding whether gaps are defects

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

### 12. Published lessons missing a snapshot or with a draft/snapshot mismatch

```sql
-- Missing published snapshot
SELECT id, code, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND content_json_published IS NULL;

-- Possible pending draft changes (only compare when both snapshots exist)
SELECT id, code, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND content_json_published IS NOT NULL
  AND content_json IS NOT NULL
  AND content_json <> content_json_published;
```

The second query compares stored text and can produce formatting-only differences. The service normalizes JSON before computing its status; this SQL is a triage list, not a definitive status verdict. A published row with no draft but a valid published snapshot is intentionally supported by the editor and is not flagged as missing a snapshot.

## Ranked recommendations

1. **High — settle the lesson-parent contract.** Decide whether direct-term lessons are a supported curriculum shape. If supported, align admin tree views and integrity checks with the public tree. If unsupported, plan a reviewed migration of affected lessons into units before enforcing a non-null `unit_id`; do not change published content automatically.
2. **High — fix the lesson create contract after schema parity is confirmed.** The current service insert omits required `term_id` in the baseline schema. Check the migration chain and applied schema, then make the service/schema contract explicit; this agent must not change migrations.
3. **High — verify the dual term references.** Add a repeatable read-only check for lesson/unit term mismatches and missing lesson terms. If schema changes are approved, route them to `db-migrations`; this agent must not change migrations.
4. **High — review publication gating and scheduled publish behavior.** Require the intended approval gate and ensure scheduled publishing creates a consistent published snapshot before exposing a lesson as published. This is a handoff, not a publish action by this agent.
5. **High — review deletion semantics.** The current cascade chain deletes unit-attached lessons when parent units/terms/grades are deleted, while direct-term lessons lack a term FK. Keep all deletion and migration work owner-controlled.
6. **Medium — define identity rules.** If unit and lesson codes are identifiers, consider constraints for `(term_id, code)` and `(unit_id, code)` after checking existing duplicates.
7. **Medium — define rank numbering.** Decide whether rank values are 0- or 1-based and whether contiguity is required, then implement matching validation and reports.
8. **Medium — audit branch references and representation.** Decide whether branch-specific terms are supported, enforce that the branch exists and belongs to the same grade, and ensure consumers use a consistent branch-aware tree.
9. **Medium — audit publication snapshots separately.** Structural validity and publish-state consistency are different checks; neither proves the other.

## Verification limits

- Repository source and baseline schema were inspected from `main`; the existing Grade 7 Science proposal was read from its agent branch.
- Live database rows, exact live counts, applied-schema parity, and live API behavior: **not verified**.
- SQL checks, seed scripts, importer, CI, and tests: **not run**.
- Production state and student/user data: **not accessed**.
- No code, schema, curriculum content, or published data was changed.
