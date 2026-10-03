# School Curriculum Tree Rules Report

- Agent: school-curriculum-architect
- Repository: alibilal121/erydu-api
- Date: 2026-10-03
- Status: DRAFT / report-only
- Task: #105

## Safety

The repository has no open issue or PR carrying the `freeze` label in this run: **not frozen**.

No live server, live database, production school data, student data, merge, deploy, or publication action was performed.

## Repository tree

The curriculum service models the school hierarchy as:

```
stage
└── grade
    └── branch
        └── subject
            └── term
                └── unit
                    └── lesson
```

The core curriculum tables inspected/referenced by the service are:

- `school_grades`
- `school_grade_band_configs` (band configuration referenced by the school curriculum area)
- `school_subjects`
- `school_terms`
- `school_units`
- `school_lessons`

The public curriculum paths traverse terms → units → lessons rather than allowing a lesson to be attached directly to a term.

## Rules and enforcement

| Rule | Evidence / enforcement | Gap |
|---|---|---|
| A term belongs to a grade and subject | Curriculum service reads terms by grade/subject and subjects are discovered through `school_terms.subject_id` | Exact FK/constraint enforcement was not verified from a migration snapshot |
| A unit belongs to a term | Public tree queries join `school_units` to `school_terms` by `term_id` | Need a repository-side integrity query to detect orphan units |
| A lesson belongs to a unit | Public tree queries join `school_lessons` to `school_units` by `unit_id`; the lesson completion flow also resolves unit/term through this join | Need a repository-side integrity query to detect orphan lessons |
| Lessons are not direct children of terms | No direct term→lesson relationship is used by the curriculum tree; lesson navigation resolves through unit | A migration/schema check should confirm no nullable/direct term reference exists elsewhere |
| Sibling ordering is explicit | Curriculum tree ordering uses stored `rank_order` values for terms, units, and lessons; grades also use `rank_order` | Duplicate ranks can be ambiguous; no read-only checker was found in the inspected service |
| Public tree only exposes published lessons | Student-facing lesson queries use `status = 'published'` and `content_json_published IS NOT NULL` | Need an explicit report for published lessons with missing snapshots |
| Draft and published lesson content are separate | Lesson status logic compares `content_json` and `content_json_published`; modified content is distinguished from published content | No automated repository report was found that lists modified lessons |
| Published content should not be silently overwritten | Service has separate draft/published representations and the agent safety policy requires versioned owner decisions | This is workflow policy, not a demonstrated DB constraint |
| Deletion must preserve tree integrity | Service exposes generic row deletion, but the inspected code does not itself prove every FK cascade/restrict rule | Migration-level ON DELETE behavior must be verified before any deletion work |
| Locale fallback exists | Curriculum service selects requested translation and falls back to English/code | Missing Arabic/English translations can therefore remain hidden unless explicitly audited |
| Student completion resolves lesson → unit → term | Completion code joins lesson to unit and uses the unit's term | Orphan lessons would break or bypass expected hierarchy; should be checked before publication |

## Orphan checks

The following read-only SQL is proposed for the owner to run against a safe database snapshot. **These queries were not run by this agent.**

### Orphan terms

```sql
SELECT t.id, t.grade_id, t.subject_id
FROM school_terms t
LEFT JOIN school_grades g ON g.id = t.grade_id
LEFT JOIN school_subjects s ON s.id = t.subject_id
WHERE g.id IS NULL OR s.id IS NULL;
```

### Orphan units

```sql
SELECT u.id, u.term_id
FROM school_units u
LEFT JOIN school_terms t ON t.id = u.term_id
WHERE t.id IS NULL;
```

### Orphan lessons

```sql
SELECT l.id, l.unit_id
FROM school_lessons l
LEFT JOIN school_units u ON u.id = l.unit_id
WHERE u.id IS NULL;
```

### Empty terms

```sql
SELECT t.id, t.grade_id, t.subject_id
FROM school_terms t
LEFT JOIN school_units u ON u.term_id = t.id
GROUP BY t.id, t.grade_id, t.subject_id
HAVING COUNT(u.id) = 0;
```

### Empty units

```sql
SELECT u.id, u.term_id
FROM school_units u
LEFT JOIN school_lessons l ON l.unit_id = u.id
GROUP BY u.id, u.term_id
HAVING COUNT(l.id) = 0;
```

## Ordering-gap checks

The repository uses `rank_order` rather than deriving order from display titles. The following checks should be used to find duplicate sibling ranks.

### Duplicate term ranks

```sql
SELECT grade_id, subject_id, rank_order, COUNT(*) AS n
FROM school_terms
GROUP BY grade_id, subject_id, rank_order
HAVING COUNT(*) > 1;
```

### Duplicate unit ranks

```sql
SELECT term_id, rank_order, COUNT(*) AS n
FROM school_units
GROUP BY term_id, rank_order
HAVING COUNT(*) > 1;
```

### Duplicate lesson ranks

```sql
SELECT unit_id, rank_order, COUNT(*) AS n
FROM school_lessons
GROUP BY unit_id, rank_order
HAVING COUNT(*) > 1;
```

A separate gap query should compare each sibling set to the expected sequence. The expected sequence must be confirmed from the actual seed/migration convention before treating a missing integer as an error; a non-contiguous sequence is not automatically a data defect if the repository intentionally reserves ranks.

## Publish-state checks

Published lessons should have a published snapshot:

```sql
SELECT id, unit_id, status
FROM school_lessons
WHERE status = 'published'
  AND (content_json_published IS NULL OR content_json_published = '');
```

Modified lessons should be reviewed separately:

```sql
SELECT id, unit_id, status
FROM school_lessons
WHERE status = 'published'
  AND content_json_published IS NOT NULL
  AND content_json IS NOT NULL
  AND CAST(content_json AS CHAR) <> CAST(content_json_published AS CHAR);
```

The second query is only a first-pass diagnostic because JSON canonicalization can make textual comparison noisy; the service itself normalizes JSON before computing lesson status.

## Delete-cascade risk

The service contains generic delete helpers and CRUD methods for curriculum entities. The inspected service does not establish the database's foreign-key action for every relationship. Therefore:

- Do not assume deleting a grade, subject, term, or unit is safe.
- Do not infer cascade behavior from application code.
- Before any destructive work, inspect the actual migration constraints or a schema export.
- This agent will not perform schema changes; migration fixes belong to `db-migrations`.

## Numbering / tree consistency

The safest current rule is:

1. Use parent foreign keys to establish hierarchy.
2. Use `rank_order` for display order.
3. Treat codes/titles as identifiers for human-facing consistency, not as a substitute for parent relationships.
4. Flag duplicate sibling ranks.
5. Flag missing bilingual titles.
6. Flag empty parents and orphan children.
7. Do not renumber published content without an owner-approved migration/versioning plan.

## Gaps found

Repository inspection establishes the tree behavior and the checks needed, but this connector run did **not** execute SQL against a database or a checked-in database snapshot. Consequently the following are **not verified**:

- Whether any orphan term/unit/lesson currently exists.
- Whether any term or unit is empty.
- Whether sibling ranks contain duplicates or intentional gaps.
- Exact migration-level FK and ON DELETE behavior.
- Exact current row counts.
- Exact bilingual title completeness.
- Whether any published lesson is missing its published snapshot.
- Whether any current published lesson is in the modified state.
- Live API behavior.
- CI and `npm test`.

## Ranked recommendations

### P0 — Run the read-only integrity queries on a safe snapshot

Capture results for orphan terms, orphan units, orphan lessons, empty terms, empty units, and duplicate ranks.

### P1 — Verify migration constraints

Document the exact foreign keys and ON DELETE behavior for grade → term → unit → lesson relationships. If a schema change is needed, open an issue for `db-migrations`; do not change migrations here.

### P1 — Add a repeatable repository-side tree checker

A checker should report:

- orphan references,
- empty parents,
- duplicate sibling ranks,
- missing bilingual titles,
- published lessons missing snapshots,
- modified published lessons,
- duplicate codes within the same parent.

### P2 — Define the canonical numbering policy

Confirm whether ranks must be contiguous starting at 1 or may contain reserved gaps. Do not repair numbering until the owner approves the policy.

## Not verified

Live database contents, live server behavior, production school data, student records, CI, test execution, migration execution, and production publication are all **not verified**.

## Next run

If this report is accepted, the next curriculum run should use a safe repository/database snapshot or approved exported data to produce the actual grade → subject → term → unit inventory, then select exactly one grade band and one subject with the largest verified structural gap for a proposal-only bilingual draft.
