# Current State — School Assessment Designer

Date: 2026-10-03
Agent: school-assessment-designer
Scope: repository inspection only; live data and database state are not verified.

## Verified model

### Items
Verified from `migrations/000_baseline_schema.sql` and `services/school/itemService.js`:
- `school_items`: `id`, `template_id`, optional `lesson_id`, `code`, JSON payload, decimal difficulty (default 1.50), Bloom level, Arabic explanation/hint, lifecycle status (`draft`, `in_review`, `approved`, `published`, `archived`), author/reviewer ids, timestamps.
- Items are validated against `school_template_schemas.schema_json`; scoring behavior is defined separately in `scoring_json`.
- Item-to-skill links are stored in `school_item_skills` with a weight.
- Distractors are stored in `school_item_distractors` with option index, optional misconception link, and weight. The schema does not store distractor text directly; option text is expected to live in the item payload JSON.
- The service exposes item reads with linked skills and distractors and supports draft creation/update with skill links.

### Templates and import format
Verified from `routes/school/itemAdminRoutes.js`:
- CSV templates exist for skills, MCQ items, fill-in-the-blank items, sorting items, lessons and units.
- MCQ template columns are:
  `lesson_id,template_code,code,difficulty,question_en,question_ar,question_ku,options_json,correct_index,explanation_en,explanation_ar,explanation_ku,skill_ids`.
- Fill-blank template columns are:
  `lesson_id,template_code,code,difficulty,text_en,text_ar,text_ku,blanks_json,skill_ids`.
- The route supports preview/commit import and template validation.

### Assessments and blueprints
Verified from `migrations/000_baseline_schema.sql` and `services/school/assessmentService.js`:
- `school_assessments`: grade, subject, code, Arabic/English titles, kind (`quiz`, `unit_test`, `term_exam`, `mock_exam`), duration, lifecycle status (`draft`, `published`, `archived`).
- `school_assessment_blueprints`: assessment id, optional skill id, item count, weight, difficulty min/max.
- Auto-selection filters published items by blueprint skill and difficulty, using item-template records; warnings are emitted when fewer candidates exist than the target.
- Attempt scoring uses template-specific payload/scoring behavior. The prompt's no-scoring-code rule is therefore applicable.

## Existing migrations and seeds

Verified:
- The baseline schema contains the school assessment/item/template tables above, plus skills, misconceptions, grades, subjects, lessons, workflow, bundle and attempt tables.
- The repository also contains later dated migrations through 2026-10-03, including agent-office and Spanish-title migrations.
- Exact seed coverage for assessment items, distractors, misconceptions, blueprints, grades and subjects was not verified in this run because the relevant seed-file inventory and contents were not fully inspected.

## Gaps and verification status

The following were not safely measurable from the repository inspection completed in this run:
- Skills with no items: not verified.
- Items without an answer key: not verified.
- Items without a skill link: not verified.
- Items without distractors or misconception links: not verified.
- Subjects/grades with no blueprint: not verified.
- Difficulty inconsistencies between skills, items and blueprints: not verified.
- Existing school-assessment-designer report history: no `docs/agents/reports/school-assessment-designer/` directory was present in the `main` reports listing.

## Ranked fix list

1. Build a read-only inventory report from repository seed/import data for skills, items, distractors, misconceptions, grades, subjects and blueprints.
2. Flag every item missing a key, explanation, skill link, or required distractor/misconception coverage.
3. Compare item difficulty with linked skill difficulty and blueprint min/max ranges.
4. Identify subjects/grades without any blueprint and propose draft blueprints.
5. Draft fixes only after the inventory is reviewed by school QA and the owner.

## Evidence limits

No live server, live database, or runtime test was queried. Tests were not run. CI results were not checked.
