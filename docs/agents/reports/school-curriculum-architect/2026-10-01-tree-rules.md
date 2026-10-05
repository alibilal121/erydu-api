# Curriculum tree rules — 2026-10-05

Agent: school-curriculum-architect

## Rule | enforced where | gap

| Rule | Enforced where | Gap / verification |
|---|---|---|
| A lesson belongs to a unit | services/school/curriculumService.js Lessons.create/list and getGradeTree | Service uses unit_id; database FK enforcement is not verified. |
| A unit belongs to a term | Units.create/list and getGradeTree | Service supplies term_id; DB FK enforcement is not verified. |
| A term belongs to a grade and subject | Terms.create/list and getGradeTree | Service supplies grade_id and subject_id; exact DB constraints/live rows are not verified. |
| No lesson should bypass a unit | Lessons.list and getGradeTree join lessons through units | getPath contains legacy COALESCE(u.term_id, l.term_id), so migration history must be checked before declaring direct-term attachment impossible. |
| Orphan units/lessons should not exist | getGradeTree uses joins | No service-level orphan detector exists; use the read-only checks below. |
| Ordering is explicit | Terms/units/lessons use rank_order | The service does not enforce contiguous or unique ranks. |
| Published content is separate from draft | Lessons.getContent/publish/unpublish/listByStatus | Snapshot logic is present; live consistency is not verified. |
| Delete cascades are safe | deleteRow issues direct DELETE | Cascade behavior is migration-defined and not verified. |

## Read-only checks for the owner

Do not run these from this agent. They are proposed SELECT checks only.

### Orphan units

```sql
SELECT u.id, u.term_id, u.code
FROM school_units u
LEFT JOIN school_terms t ON t.id = u.term_id
WHERE t.id IS NULL;
```

### Orphan lessons

```sql
SELECT l.id, l.unit_id, l.code
FROM school_lessons l
LEFT JOIN school_units u ON u.id = l.unit_id
WHERE u.id IS NULL;
```

### Empty terms

```sql
SELECT t.id, t.grade_id, t.subject_id, t.code
FROM school_terms t
LEFT JOIN school_units u ON u.term_id = t.id
WHERE u.id IS NULL;
```

### Empty units

```sql
SELECT u.id, u.term_id, u.code
FROM school_units u
LEFT JOIN school_lessons l ON l.unit_id = u.id
WHERE l.id IS NULL;
```

### Duplicate unit ranks within a term

```sql
SELECT term_id, rank_order, COUNT(*) AS n
FROM school_units
GROUP BY term_id, rank_order
HAVING COUNT(*) > 1;
```

### Duplicate lesson ranks within a unit

```sql
SELECT unit_id, rank_order, COUNT(*) AS n
FROM school_lessons
GROUP BY unit_id, rank_order
HAVING COUNT(*) > 1;
```

### Published snapshot mismatches

```sql
SELECT id, status, published_at
FROM school_lessons
WHERE status = 'published'
  AND (content_json_published IS NULL OR content_json IS NULL OR content_json <> content_json_published);
```

### Direct term attachment, if the legacy column exists

```sql
SELECT id, term_id, unit_id, code
FROM school_lessons
WHERE unit_id IS NULL AND term_id IS NOT NULL;
```

## Delete-cascade verification

Inspect migrations for foreign keys on school_terms.grade_id, school_terms.subject_id, school_units.term_id, school_lessons.unit_id, and any legacy school_lessons.term_id. The desired policy must be explicit before owner approval; deleting a parent must not silently destroy published curriculum unless that cascade is intentionally designed and approved.

## Not verified

- Live database rows and exact orphan/duplicate counts.
- Whether the current database has the legacy school_lessons.term_id column.
- Exact migration FK and ON DELETE rules.
- Live API behavior.
- CI and tests.
- Production state.
- Student/user data.

No SQL was run. No live data was changed.
