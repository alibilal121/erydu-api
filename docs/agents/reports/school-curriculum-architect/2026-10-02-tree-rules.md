# School curriculum tree rules — 2026-10-02

## Scope

Issue #105: TASK school-curriculum-architect: validate the curriculum tree for gaps and orphans.

Verified against main repository source: docs/database.md, migrations/000_baseline_schema.sql, services/school/curriculumService.js, docs/agents/FEATURES.md (F7), and the school-curriculum-architect role in docs/agents/AGENT-PROMPTS.md.

No live database, live API, or production server was queried.

## Tree contract

The intended school tree is:

stage → grade → branch → subject → term → unit → lesson

The core curriculum structure is school_grades, school_grade_band_configs, school_subjects, school_terms, and school_units; lessons are school_lessons.

The curriculum service builds a grade tree by loading the grade, subjects, grade terms, units joined to terms, and lessons joined through units. It then attaches terms to subjects, units to terms, and lessons to units.

## Findings

### 1. Lessons attached directly to a term — GAP

school_lessons.unit_id is nullable. school_lessons.term_id is NOT NULL, but the baseline schema has no foreign key from term_id to school_terms.

Lessons.create() inserts unit_id but does not insert term_id. Lessons.getPath() explicitly uses COALESCE(u.term_id, l.term_id), which is evidence that legacy/direct-term lessons are expected.

getGradeTree() only joins lessons through school_units, so a lesson with unit_id IS NULL is invisible in the normal grade tree.

Proposed read-only checks:

    SELECT l.id, l.code, l.term_id, l.unit_id, l.status
    FROM school_lessons l
    LEFT JOIN school_units u ON u.id = l.unit_id
    WHERE l.unit_id IS NULL OR u.id IS NULL;

    SELECT l.id, l.code, l.term_id, l.unit_id
    FROM school_lessons l
    LEFT JOIN school_terms t ON t.id = l.term_id
    WHERE t.id IS NULL;

Do not delete or rewrite these rows automatically. Inventory them, decide the intended unit, then migrate through an owner-approved versioned change.

### 2. Orphan units — schema prevents ordinary FK orphans

school_units.term_id is NOT NULL and has fk_units_term referencing school_terms(id) ON DELETE CASCADE.

Proposed read-only check:

    SELECT u.id, u.code, u.term_id
    FROM school_units u
    LEFT JOIN school_terms t ON t.id = u.term_id
    WHERE t.id IS NULL;

Expected result on a clean database: zero rows. Live result is not verified.

### 3. Ordering gaps and duplicate order values — GAP

Grades, terms, units, and lessons use integer rank_order fields. The service orders by them, but the baseline schema does not enforce uniqueness or contiguity. Defaults are 0, so the repository does not establish a database rule that numbering must start at 1.

Proposed duplicate checks:

    SELECT grade_id, subject_id, rank_order, COUNT(*) AS n
    FROM school_terms
    GROUP BY grade_id, subject_id, rank_order
    HAVING COUNT(*) > 1;

    SELECT term_id, rank_order, COUNT(*) AS n
    FROM school_units
    GROUP BY term_id, rank_order
    HAVING COUNT(*) > 1;

    SELECT unit_id, rank_order, COUNT(*) AS n
    FROM school_lessons
    GROUP BY unit_id, rank_order
    HAVING COUNT(*) > 1;

Proposed gap check for terms:

    WITH ordered AS (
      SELECT id, grade_id, subject_id, rank_order,
             ROW_NUMBER() OVER (
               PARTITION BY grade_id, subject_id
               ORDER BY rank_order, id
             ) AS rn,
             MIN(rank_order) OVER (
               PARTITION BY grade_id, subject_id
             ) AS min_rank
      FROM school_terms
    )
    SELECT *
    FROM ordered
    WHERE rank_order <> min_rank + rn - 1;

Repeat the same pattern for school_units partitioned by term_id and school_lessons partitioned by unit_id.

These checks report only. The first-number convention must be established from approved seed data before any renumbering.

### 4. Delete cascades — mostly enforced, with one important hole

Verified baseline relationships:
- grade → terms: ON DELETE CASCADE
- grade → branches: ON DELETE CASCADE
- subject → terms: ON DELETE CASCADE
- term → units: ON DELETE CASCADE
- unit → lessons: ON DELETE CASCADE
- lesson → items: ON DELETE SET NULL

The important hole is school_lessons.term_id: it is NOT NULL but has no foreign key. A direct-term lesson can therefore survive a term deletion while retaining the old term_id.

Do not change the schema in this agent's work; schema changes belong to db-migrations.

### 5. Publish state — scheduled publishing has a code gap

Lessons.publish() copies content_json to content_json_published, sets status=published, and sets published_at.

Lessons.autoPublishDue(), however, updates due lessons by setting status=published and scheduled_publish_at=NULL but does not copy content_json to content_json_published and does not set published_at.

That can produce a stored published lesson with an absent or stale published snapshot.

Proposed read-only checks:

    SELECT id, code, status, published_at,
           content_json IS NOT NULL AS has_draft,
           content_json_published IS NOT NULL AS has_published_snapshot,
           scheduled_publish_at
    FROM school_lessons
    WHERE status = 'published'
      AND content_json_published IS NULL;

    SELECT id, code, status, published_at, scheduled_publish_at
    FROM school_lessons
    WHERE status = 'published'
      AND scheduled_publish_at IS NOT NULL;

Owner-api should review autoPublishDue(). This report does not change it.

## Enforcement summary

| Rule | Enforcement | Finding |
|---|---|---|
| Grade belongs to stage | FK, cascade | Enforced |
| Branch belongs to grade | FK, cascade | Enforced |
| Term belongs to grade | FK, cascade | Enforced |
| Term belongs to subject | FK, cascade | Enforced |
| Unit belongs to term | FK, cascade | Enforced |
| Lesson belongs to unit | unit_id nullable; FK only when non-null | Not enforced as mandatory |
| Lesson term reference valid | term_id required but no FK | Not enforced |
| Lesson visible in normal tree | tree reader requires unit join | Direct-term lessons are hidden |
| Order values unique | no unique constraint | Not enforced |
| Order values contiguous | no DB/application check found | Not enforced |
| Published lesson has snapshot | publish path yes; scheduled path no | Scheduled path gap |

## Ranked fix list

1. High: inventory lessons with unit_id IS NULL; these can be invisible in the normal tree and can become term orphans.
2. High: review Lessons.autoPublishDue() with owner-api; it publishes status without copying the draft snapshot or setting published_at.
3. Medium: establish and document one numbering convention from approved seed data, then add a read-only validator/report before any renumbering.
4. Medium: add read-only checks for orphan units, invalid lesson term references, duplicate order values, and ordering gaps.
5. Low / schema-owner: decide whether school_lessons.term_id should remain as a legacy compatibility field. Any schema change belongs to db-migrations.

## Import and seed boundary

docs/database.md identifies migrations/000_baseline_schema.sql as the schema source of truth. The exact school seed script and import-bundle implementation were not located by the available repository file lookup in this run, so their numbering conventions and bundle columns are not verified.

## Verification boundary

Repository source reviewed: yes.
Live database: not verified.
Live server/API: not verified.
Seed data contents: not verified.
Import-bundle implementation: not verified.
Tests: not run.
CI result: not verified.
No production writes were made.
