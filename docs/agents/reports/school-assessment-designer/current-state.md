# School assessment designer current-state report

Status: draft report for owner review. Repository source inspected from `main`; live server, live database, CI, and current production content are **not verified**.

## Scope and safety

- No open issue or pull request with label `freeze` was found in the repository search at run time: **not frozen**.
- No published school data was changed.
- No live server or live database was queried.
- No tests were run in this connector environment.

## Model observed in the repository

### Items

Migration `migrations/000_baseline_schema.sql` defines `school_items` with:

- `id`, `template_id`, optional `lesson_id`, optional `code`
- `payload_json` (JSON payload validated by the database)
- `difficulty` decimal, default 1.50
- optional `bloom_level` enum: remember, understand, apply, analyze, evaluate, create
- Arabic explanation and hint fields
- `status` enum: draft, in_review, approved, published, archived
- author/reviewer identifiers and timestamps

Items are linked to skills through `school_item_skills` with a weighted many-to-many relation. This supports the required skill link, but repository data coverage was not verified.

### Distractors and misconceptions

Migration `migrations/000_baseline_schema.sql` defines `school_item_distractors` with:

- `item_id`
- `option_index`
- optional `misconception_id`
- `weight`

The foreign key to `school_misconceptions` uses `ON DELETE SET NULL`, so a distractor can exist without a retained misconception link. The repository does not provide a verified count of distractors or misconception coverage in this run.

### Assessments and blueprints

Migration `migrations/000_baseline_schema.sql` defines `school_assessments` with:

- optional `grade_id` and `subject_id`
- unique `code`
- Arabic title and optional English title
- `kind`: quiz, unit_test, term_exam, mock_exam
- duration
- `status`: draft, published, archived
- timestamps

`school_assessment_blueprints` contains:

- `assessment_id`
- optional `skill_id`
- `item_count`
- `weight`
- `difficulty_min` and `difficulty_max`

This is sufficient to express skill coverage and difficulty bands, but actual blueprint coverage by subject and grade was not verified.

## Admin/API behavior observed

### Item admin routes

`routes/school/itemAdminRoutes.js` exposes:

- list/get/create/update/delete item operations
- validation-only endpoint
- bulk import preview and commit endpoints using CSV
- read-only template listing
- CSV template downloads

The MCQ CSV template includes:

`lesson_id, template_code, code, difficulty, question_en, question_ar, question_ku, options_json, correct_index, explanation_en, explanation_ar, explanation_ku, skill_ids`

The example template marks a skill link through `skill_ids`. The template example contains a key through `correct_index`, but the exact import validation behavior was not executed.

### Assessment admin routes

`routes/school/assessmentAdminRoutes.js` exposes:

- assessment list/get/create/update/delete
- add/update/delete blueprint
- preview of auto-selection

The route layer confirms that blueprint editing and automatic item selection are supported. Selection behavior and scoring behavior were not executed or changed.

## Existing seed / migration evidence

Verified repository files include:

- `migrations/000_baseline_schema.sql`
- `migrations/013_hear_it_clips.sql`
- dated agent-office migrations
- school-related utility scripts including `scripts/audit-school-lesson.js` and `scripts/seed-templates.js`

The repository's `routes/school/README.md` states that the school curriculum track is isolated from the language-learning track and references a `005_school_curriculum.sql` design. The currently listed migration directory did not expose a separate file with that exact name during this run; the baseline schema contains the school tables inspected above.

Actual seed-row contents for school items, distractors, misconceptions, assessments, and blueprints were **not verified** from this connector run.

## Gap assessment

The following are repository-data checks requested by the role, but their actual row-level results are **not verified** because no live database is available and no complete seed dataset was exposed in the inspected files:

1. Skills with no items — **not verified**
2. Items without an answer key — **not verified**
3. Items without a skill link — **not verified**
4. Items without distractors — **not verified**
5. Distractors without misconception coverage — **not verified**
6. Subjects and grades with no blueprint — **not verified**
7. Difficulty values that look inconsistent with grade or skill — **not verified**
8. Published versus draft status distribution — **not verified**
9. Current open-review or owner-approval state — **not verified**

## Ranked fix list

1. **Create a read-only repository/DB audit path** that reports the nine checks above without touching live data or changing scoring.
2. **Require a non-empty answer key and at least one skill link** during item validation/import.
3. **Require distractor misconception coverage** for MCQ proposals before QA review.
4. **Add blueprint coverage checks** for each subject/grade pair and flag missing skill bands.
5. **Add difficulty consistency checks** against grade, skill, and blueprint min/max bands.
6. **Document the canonical import bundle shape** for draft proposals, including proposal status, bilingual text, answer key, explanations, distractors, misconception links, and skill IDs.
7. **Add a report fixture or sample dataset** so the assessment designer can validate structure without querying production.

## Next step

Use this report as the baseline for a future draft-only item bundle once a skill gap is verified from the school-skill-graph work or from a repository-backed audit. Do not publish or import any proposal until school-qa says APPROVED and the owner says go.
