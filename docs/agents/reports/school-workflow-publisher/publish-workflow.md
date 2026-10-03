# School publish workflow

Read from `main` on 2026-10-03. This report is repository/code-only; live database, live server, and learner production data were not verified.

## States and transitions

The workflow service defines:

- `draft -> in_review`
- `in_review -> approved`
- `in_review -> draft`
- `approved -> published`
- `approved -> draft`
- `published -> archived`
- `archived ->` no further transition

Source: `services/school/workflowService.js` (TRANSITIONS). The service loads the entity, checks the transition, updates its status, then records the transition in `school_workflow_log`.

The schema confirms lesson/content statuses include `draft`, `in_review`, `approved`, `published`, and `archived`.

## Roles and API behavior

`routes/school/workflowRoutes.js` gates transitions as follows:

- Author: `POST /:type/:id/submit` moves `draft -> in_review`.
- Reviewer: `POST /:type/:id/approve` moves `in_review -> approved`.
- Reviewer: `POST /:type/:id/reject` moves `in_review -> draft`.
- Publisher: `POST /:type/:id/publish` moves `approved -> published`.
- Publisher: `POST /:type/:id/archive` moves `published -> archived`.

The same route module exposes dashboard, pending-review, and workflow-history reads. `workflowService.js` implements dashboard counts, pending review ordering, history joins to usernames, and the transition/audit write.

## Bundle/version records

The baseline schema defines:

- `school_publish_bundles`: bundle id, version id, grade/subject, manifest JSON, bundle hash, size, status (`building|ready|deployed|failed`), and publish timestamp.
- `school_bundle_items`: bundle/item membership plus an item hash.
- `school_workflow_log`: entity, from/to status, actor, comment, and timestamp.

These records provide bundle identity, item hashes, and workflow history. The inspected workflow service does not itself construct or deploy a publish bundle.

## Learner view

The learner curriculum routes select only lessons with `status = 'published'`. The continue-lesson endpoint filters published lessons for the learner's enrolled grade, and the lesson endpoint serves the learner lesson through the curriculum service.

Other learner school endpoints also require published lessons/content. For example, mistakes and matching-pairs queries select published lessons and published lesson content.

Exact live rendering was not verified.

## Reverting a bad publish

The inspected state machine has no direct `published -> draft` or `published -> approved` transition. A published entity can only move to `archived`.

The bundle schema contains version/bundle metadata, but the inspected workflow service contains no implementation for restoring a previous bundle/version. Therefore a complete automated rollback procedure is **not verified** in this repository path.

## Risks and gaps

1. **No direct published rollback:** `published` only transitions to `archived`; restoring a prior version is not implemented in the inspected workflow service.
2. **Bundle lifecycle is separate:** bundle status/hash/version data exist in the schema, but bundle construction/deployment is not wired into `workflowService.js`.
3. **Owner-go enforcement is not visible here:** the publish endpoint enforces the `publisher` role, but the inspected transition code does not check for an owner's specific `go` comment. The agent policy still requires owner go and forbids this agent from publishing.
4. **Workflow audit and bundle contents are separate records:** reconstructing an exact deployed bundle requires correlating workflow history with bundle/item records.
5. **Learner filtering was checked in selected school routes, not every repository consumer.**

## Verification limits

- No live database query was performed.
- No live server was touched.
- No SQL was executed.
- No code or tests were run.
- No production learner data was inspected.
- The school-QA report directory was searched; no current school-QA report was found in the repository.
- Audit-script execution was not performed.

## Sources

- `routes/school/workflowRoutes.js`
- `services/school/workflowService.js`
- `services/school/bulkImportService.js`
- `routes/school/curriculumPublicRoutes.js`
- `migrations/000_baseline_schema.sql`
- `docs/agents/AGENT-PROMPTS.md`
- `docs/agents/OWNERSHIP.md`
- `docs/agents/BOOK-INGESTION.md`
- `docs/agents/specs/school-lesson-style-standard.md`
- `docs/agents/specs/language-course-quality-gate.md`
