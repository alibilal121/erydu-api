# School Curriculum Current-State Report

- Agent: school-curriculum-architect
- Repository: alibilal121/erydu-api
- Branch: agent/school-curriculum-architect/current-state
- Date: 2026-10-01
- Status: DRAFT / repository-only inventory

## Safety check

No open issue or pull request with the label `freeze` was found in the repository search at the time of this run: **not frozen**.

No live server or live database was queried. Any counts or rows that require database execution are therefore **not verified**.

## Verified tree shape

The repository documents and implements the school curriculum hierarchy as:

```
stages
└── grades
    └── branches
        └── subjects
            └── terms
                └── units
                    └── lessons
```

This shape is described in `docs/agents/FEATURES.md` (F7) and is implemented by the curriculum service joins:

- `school_stages`
- `school_grades`
- `school_subjects`
- `school_terms`
- `school_units`
- `school_lessons`

The public tree service joins units through terms and lessons through units, and orders terms/units/lessons by their stored rank/order fields.

## Repository evidence about seeded scope

The repository contains a seed script named `seed-all-grades.js` whose comments and queries state that it is intended to create one lesson per unit for every grade (1–12) and every subject.

Verified from that script:

- Intended grade coverage: grades 1–12.
- Intended lesson pattern: one starter lesson per unit, with code `l1`, rank order `1`.
- Lesson titles are derived from unit English/Arabic titles.
- Published and draft lesson snapshots are stored separately in `content_json` and `content_json_published`.

The repository also contains Grade 1-specific seed scripts:

- `seed-g1-all-subjects.js`
- `create-g1-arabic-lessons.js`

Verified from those scripts:

- Grade 1 is a real seeded target.
- Grade 1 Arabic uses subject id `sub-arabic`.
- Grade 1 Arabic is expected to have both terms represented in the seed flow.
- Unit ids follow a pattern such as `unit-g1-arabic-<term>-<unit>`.
- Lesson ids follow a pattern such as `lesson-g1-arabic-<term>-<unit>-1`.

## Current tree inventory

A complete row-by-row inventory of the live seed/migration data could not be verified in this connector-only run because the repository does not expose a checked-in report and this run cannot query the live database. The following is the maximum repository-verified inventory:

### Stages

- Stage hierarchy exists in the schema/service model.
- Exact stage rows and bilingual titles: **not verified**.

### Grades

- Seed intent covers grades 1 through 12.
- Exact grade rows, codes, Arabic titles, English titles, rank ordering, and whether any additional “above 12” grade exists: **not verified**.

### Branches

- Branches are part of the supported tree model.
- Exact branch rows and grade associations: **not verified**.

### Subjects

- Subjects are attached to terms through `school_terms.subject_id`.
- Grade 1 Arabic is verified by repository seed code as `sub-arabic`.
- Exact subject list, titles, branch coverage, and bilingual completeness: **not verified**.

### Terms

- Terms are attached to grades and subjects.
- Exact term rows, numbering scheme, and whether every subject has the same term count: **not verified**.

### Units

- Units are attached to terms and carry bilingual titles plus rank order.
- Exact unit rows, numbering, duplicates, and orphan status: **not verified**.

### Lessons

- Lessons are attached to units.
- Repository seed scripts intend one lesson per unit for the all-grades seed path.
- Exact lesson rows, publication status, and title completeness: **not verified**.

## Gap checks

The following checks are required against the actual migration/seed output or a database export. They remain **not verified** in this run:

1. Grades with no subjects.
2. Subjects with no terms.
3. Terms with no units.
4. Units with no lessons.
5. Orphaned subjects, terms, units, or lessons.
6. Duplicate codes or duplicate rank orders within a parent.
7. Inconsistent numbering across grades, subjects, terms, and units.
8. Missing English titles.
9. Missing Arabic titles.
10. Mismatched bilingual title pairs.
11. Published lessons whose draft snapshot differs unexpectedly.
12. Any grade above 12.
13. Branches that are present in the model but absent from current seed data.

## Repository-level observations

1. The F7 feature description says the learner-facing tree is locale-aware and falls back to English or code when a requested translation is unavailable.
2. The curriculum service uses `rank_order` for ordering, so numbering consistency should be checked against both codes and rank values.
3. The seed scripts use a starter lesson template and can publish lessons automatically; this creates a risk that a unit can appear complete structurally while its instructional content remains placeholder text.
4. The curriculum service supports separate draft and published lesson content, which is aligned with the safety requirement not to overwrite published content without a new version.
5. `schoolService.js` contains student and class reporting paths; these were not used and no student data was copied into this report.

## Ranked fix list

### P0 — Obtain a reproducible repository-side inventory

Add or document a read-only inventory command/export that can enumerate the school tables from a safe snapshot or fixture without touching live production data. The output should include every stage, grade, branch, subject, term, unit, and lesson with ids, codes, ranks, bilingual titles, and publication status.

### P1 — Add structural integrity checks

Create a read-only checker for:

- orphan foreign-key-like references,
- duplicate sibling codes/ranks,
- missing bilingual titles,
- empty parent nodes,
- units without lessons,
- lessons without valid units.

The checker should produce machine-readable output and a Markdown summary.

### P1 — Distinguish starter placeholders from authored lessons

Flag lessons whose content still contains the starter-template wording from the seed scripts, so “has a lesson” is not treated as “instructionally complete.”

### P2 — Standardize numbering

Document the canonical numbering scheme for:

- grade codes,
- subject codes,
- term codes,
- unit codes,
- lesson codes.

Then compare all seeded rows against it.

### P2 — Add above-grade-12 policy

The owner should decide whether “and above” means a formal post-12 stage/grade family or only a future extension point. The repository currently verifies only the 1–12 seed intent.

## What is not verified

- Live database contents.
- Production data.
- Exact migration row values.
- Exact counts by grade/subject/term/unit/lesson.
- CI results.
- `npm test`.
- Any live API response.
- Any student or school records.

## Next run

If this report is accepted as the current-state baseline, the next run should select one grade band and one subject with the largest verified gap from a repository snapshot, then draft one proposal bundle with bilingual titles, term/unit ordering, aims, and skill references. It must remain proposal-only and go through school-qa and owner approval.
