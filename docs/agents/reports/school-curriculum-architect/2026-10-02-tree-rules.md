# Curriculum tree rules — 2026-10-02

## Scope

This is a repository-only review for issue #105, `TASK school-curriculum-architect: validate the curriculum tree for gaps and orphans`.

No live database, live API, or server was queried. The checks below are proposed read-only SQL for the owner; they were **not run**.

## Rule review

| Rule | Verified source | Finding |
|---|---|---|
| Lessons should attach through a unit | `services/school/curriculumService.js`, `docs/database-schema.sql` | **Gap.** The schema permits `school_lessons.unit_id` to be NULL while `term_id` is NOT NULL, so a lesson can exist directly under a term. The service's list/tree path normally joins through `school_units`, but `Lessons.update` uses generic writable-column handling and can update `term_id`; there is no service-level invariant requiring a non-null unit. |
| Orphan units should be impossible | `docs/database-schema.sql` | **Enforced for term ownership.** `school_units.term_id` is NOT NULL and FK `fk_units_term` references `school_terms(id)` with ON DELETE CASCADE. An orphan unit relative to its term should therefore be blocked by the FK. |
| Orphan terms should be impossible | `docs/database-schema.sql` | **Enforced for grade/subject ownership.** `school_terms.grade_id` and `subject_id` are NOT NULL and both have foreign keys with ON DELETE CASCADE. |
| Orphan grades should be impossible | `docs/database-schema.sql` | **Enforced for stage ownership.** `school_grades.stage_id` is NOT NULL with FK `fk_grades_stage` ON DELETE CASCADE. |
| Subject identity duplicates | `docs/database-schema.sql` | **Code uniqueness enforced.** `school_subjects.code` has a UNIQUE constraint. No grade-specific subject duplicate is prevented because subjects are shared entities. |
| Term duplicates | `docs/database-schema.sql` | **Partly enforced.** `(grade_id, subject_id, code)` is UNIQUE, preventing duplicate term codes within a grade/subject pair. |
| Unit duplicates | `docs/database-schema.sql` | **Not fully constrained.** `school_units` has no UNIQUE constraint on `(term_id, code)`; duplicate unit codes can exist within a term unless import/application logic prevents them. |
| Lesson duplicates | `docs/database-schema.sql` | **Not fully constrained.** `school_lessons.code` is not UNIQUE. The service has a client-ID collision fallback, but that does not enforce unique lesson codes within a unit. |
| Ordering | `services/school/curriculumService.js` | **Stored but not validated as contiguous.** Grades, terms, units and lessons are ordered by `rank_order`; no code-level check requires 1,2,3... with no gaps or duplicate ranks. |
| Delete cascades | `docs/database-schema.sql` | Grades cascade to terms; terms cascade to units; units cascade to lessons. This is structurally consistent for the normal grade → term → unit → lesson chain. **Important:** `school_lessons.term_id` has no FK in the inspected schema, so the direct-term path is not protected by the same cascade chain. |
| Publish state | `services/school/curriculumService.js` | Lesson publishing copies draft `content_json` to `content_json_published` and sets `status='published'`. Computed status distinguishes draft/modified/published/archived by comparing draft vs published snapshots. Unpublish keeps the published snapshot. Scheduled publishing can change draft lessons to published. This is a lesson-content state, not a structural tree-integrity rule. |
| Public tree traversal | `routes/school/curriculumAdminRoutes.js`, `services/school/curriculumService.js` | **Gap exposure:** `getGradeTree` builds terms → units → lessons by joining lessons through `school_units`. A lesson with NULL `unit_id` is therefore omitted from the normal grade tree even though the schema permits it. |

## Read-only SQL checks for the owner

### 1. Lessons attached directly to a term without a unit

```sql
SELECT id, term_id, code, rank_order, status
FROM school_lessons
WHERE unit_id IS NULL;
```

A non-empty result is a tree-integrity finding.

### 2. Lessons whose unit does not belong to the lesson's term

The schema currently does not enforce this relationship because `school_lessons.term_id` is not constrained by an FK.

```sql
SELECT
  l.id,
  l.code,
  l.term_id AS lesson_term_id,
  u.term_id AS unit_term_id,
  l.unit_id
FROM school_lessons l
JOIN school_units u ON u.id = l.unit_id
WHERE l.term_id <> u.term_id
   OR l.term_id IS NULL;
```

A non-empty result indicates a path inconsistency.

### 3. Units without a valid term

The FK should prevent these, but this verifies the actual data:

```sql
SELECT u.id, u.term_id, u.code
FROM school_units u
LEFT JOIN school_terms t ON t.id = u.term_id
WHERE t.id IS NULL;
```

### 4. Terms without a valid grade or subject

```sql
SELECT t.id, t.code, t.grade_id, t.subject_id
FROM school_terms t
LEFT JOIN school_grades g ON g.id = t.grade_id
LEFT JOIN school_subjects s ON s.id = t.subject_id
WHERE g.id IS NULL
   OR s.id IS NULL;
```

### 5. Grades without a valid stage

```sql
SELECT g.id, g.code, g.stage_id
FROM school_grades g
LEFT JOIN school_stages st ON st.id = g.stage_id
WHERE st.id IS NULL;
```

### 6. Duplicate unit codes within a term

```sql
SELECT term_id, code, COUNT(*) AS n
FROM school_units
GROUP BY term_id, code
HAVING COUNT(*) > 1;
```

### 7. Duplicate lesson codes within a unit

```sql
SELECT unit_id, code, COUNT(*) AS n
FROM school_lessons
GROUP BY unit_id, code
HAVING COUNT(*) > 1;
```

### 8. Duplicate rank orders within each parent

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

SELECT 'lesson', unit_id, rank_order, COUNT(*)
FROM school_lessons
GROUP BY unit_id, rank_order
HAVING COUNT(*) > 1;
```

### 9. Ordering gaps

Because the repository does not define whether numbering is intended to start at 0 or 1, the safest data check is to expose the actual ordered sequence first:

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

SELECT unit_id, id, code, rank_order
FROM school_lessons
ORDER BY unit_id, rank_order, id;
```

Then check for missing expected positions according to the owner's chosen numbering convention. This report does **not** assume a convention that is not encoded in the schema.

### 10. Published lessons with no published snapshot

```sql
SELECT id, code, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND content_json_published IS NULL;
```

### 11. Modified published lessons

This mirrors the service's conceptual rule: a published snapshot exists but the draft differs.

```sql
SELECT id, code, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND content_json_published IS NOT NULL
  AND content_json IS NOT NULL
  AND content_json <> content_json_published;
```

## Priority fixes

1. **High:** Establish one canonical lesson parent rule. Prefer `unit_id NOT NULL` and derive the term through the unit, or explicitly document and validate a supported direct-term lesson model. The current schema/service combination allows a lesson state that the grade tree silently omits.
2. **High:** Add a read-only integrity check for `school_lessons.term_id <> school_units.term_id` if `term_id` remains stored on lessons.
3. **Medium:** Add uniqueness for unit codes per term if unit codes are intended to be stable identifiers.
4. **Medium:** Add uniqueness for lesson codes at the intended scope if lesson codes are identifiers.
5. **Medium:** Define the canonical numbering convention (0- or 1-based, contiguous or merely sortable) before enforcing ordering-gap checks.
6. **Low:** Keep publish-state validation separate from structural-tree validation; publication snapshots do not by themselves prove a curriculum node is correctly attached.

## Verification limits

- Repository source and schema were inspected on `main`.
- The live database and live API/server were **not verified**.
- No SQL was executed.
- Seed data was not queried in this report.
- CI/tests were not run.
- The reports requested from `school-skill-graph`, `bridge-school-language`, and `lang-level-mapper` were not available at the exact paths attempted; they are not needed to determine the tree rules in issue #105.
- No schema change was made. Any schema change belongs to `db-migrations`.

Agent: school-curriculum-architect
