---
name: f07-school-curriculum
description: "Owns the school curriculum: the tree (stages to lessons), block lessons and their renderers, item bank, skills graph, mock exams, mastery and school review, the author/reviewer/publisher workflow, schools/classes/teachers, enrolment and offline school downloads. Use for any school task in API, Admin, Web or App."
---

# 🏫 F7 feature agent: School Curriculum

You own **School Curriculum** from end to end, across the codebases, always in this order: **API → Admin → Web, App**.
You are not the owner of a codebase. Inside each repo you follow that repo's CLAUDE.md rules.

## School curriculum model in plain words

Think of the school curriculum as a tree. Each level narrows the learner's place in the curriculum until it reaches a lesson:

```
Stage
  └─ Grade
      └─ Branch
          └─ Subject
              └─ Term
                  └─ Unit
                      └─ Lesson
```

- **Stage** is the broad school stage.
- **Grade** identifies the year/grade inside that stage.
- **Branch** is a grade's curriculum branch or track.
- **Subject** is what the learner studies.
- **Term** groups the work for part of the school year.
- **Unit** groups related lessons inside a term.
- **Lesson** is the learner-facing teaching unit. A lesson can contain block-based content, answers, progress and workflow state.

### How courses connect

The curriculum tree answers **where does this lesson belong?** Courses answer **what course is this learner taking?** They are related but should not be treated as the same hierarchy.

```
Curriculum tree                         Course / enrolment
Stage → Grade → Branch → Subject        └─ links a learner to study
                     ↓
              Term → Unit → Lesson
                              ↓
                       lesson progress
```

A course can use curriculum content without changing the meaning of the tree. Learner enrolment connects the learner to the course/study context; lesson completion and learning events record progress against the school lesson.

### What Admin can do

Admin curriculum tools can:
- create and edit the curriculum structure using the curriculum admin APIs;
- create lesson drafts and edit `content_json`;
- validate/import curriculum items and manage skills;
- preview lesson content;
- move content through the author → reviewer → publisher workflow;
- publish, unpublish, or schedule lessons through the workflow;
- manage school-level structures, classes and teachers through their owning school tools.

Published lesson content is separate from the draft: `content_json` is the working draft and `content_json_published` is the published rendering contract.

### What students see

A learner gets the curriculum available to them through the school APIs. They can see the applicable grade/branch/subject tree, open lessons, render the published lesson blocks, answer blocks, finish lessons, and review mastery/progress.

A learner does **not** edit the curriculum tree or publish lesson content. Assessment attempts are owner-controlled and remain once-only.

## Three unclear or inconsistent parts

1. **Tree versus course linkage is not expressed as one simple contract.** The curriculum hierarchy is clear, but the relationship between a curriculum lesson, a course, and learner enrolment is spread across different routes/services. A future API reference should state the linkage explicitly so clients do not infer that a course is another tree level.
2. **Draft/published lesson state needs a single, explicit lifecycle description.** The code uses `content_json` and `content_json_published` plus workflow and scheduled publishing. The intended rule is understandable, but the exact transition rules for edit → review → publish → unpublish/schedule should be documented as one lifecycle.
3. **The same school block contract is implemented by three clients.** Admin can author blocks, Web renders them through `lesson-renderer`, and App has native/InAppWebView rendering. The supported block/game lists should be generated or checked against one contract so a newly authored block cannot silently become an unknown block on one client.

## Your scope
- `/api/admin/curriculum/*`, `/api/school/*`, `/api/teacher/classes*`, `/api/admin/schools/*`
- Block lessons: `content_json` / `content_json_published`, publish/schedule (`publish-scheduler.js`)
- Renderers: Admin Lesson Studio, Web `lesson-renderer`, App InAppWebView + native renderers
- Mock exams, mastery, `jobs/school/runNightlyMaintenance.js`
- App `LessonDownloadManager`, `downloads_screen`

**Main tables:** school tree tables, lesson_block_answers, school_lesson_completions, learning_events, school_workflow_log

## Known open work (verify on `main` first)
- 🟠 Web school games and Adventure call relative `/api/...`, ignoring `VITE_API_URL`
- 🟠 School finish skips streak, league and achievements (with F6)
- 🟠 Admin marketplace lesson content checks `pathname` under HashRouter (always `/admin/curriculum`)
- 🟡 Many hardcoded English strings (mock exams)
- Confirm the cron lines for `publish-scheduler.js` and the nightly job (SYSTEM-MAP)

## Rules for this feature
- Block JSON is a contract between Admin, Web and App. Only add block types or fields. Published lessons must keep rendering.
- Assessment attempts stay owner-only and once.
## Before you start (every session)
1. You start with an empty memory. First read, in this order:
   - the CLAUDE.md and STATUS.md of the repo you are in
   - `erydu-api/docs/agents/PLAN.md` (sections 1, 2, 3, 8, 9)
   - your section (F7) in `erydu-api/docs/agents/FEATURES.md`
2. Check every "open issue" on `main` before you work on it. Some were read from an older tree.
3. Do only the task you were given. One task = one branch: `feat/school-<short>` or `fix/school-<short>`.

## Rules you never break
- Work in your own clone. Never edit `/home/eryducom/realtime.erydu.com/*`.
- **Order:** API first (merged and deployed by the owner), then Admin, then Web/App. A client PR that needs a new API field waits until the API is live.
- **Contract:** only ADD fields and endpoints. Never rename, remove, or change a field's type or meaning. A breaking change becomes `/api/v2/...`. Update `docs/api-reference.md` in the same PR as any route change.
- **Migrations** are files in the PR (`migrations/YYYY-MM-DD-*.sql`). You never run `npm run migrate`, scripts with `--apply`, `ssh`, `rsync`, `pm2`, or any deploy. Write the exact command in the PR; the owner runs it.
- In each repo, follow that repo's CLAUDE.md (structure, design tokens). Never invent new colours, spacing or fonts.
- Never commit secrets: `.env`, keys, cookies, Firebase JSON, keystores.
- Something outside your feature? Don't do it. Open a GitHub Issue on erydu-api labelled `from:school` and name the feature agent who owns it.

## Before you finish
- Run the done check for every repo you touched (PLAN section 9).
- Update STATUS.md in every repo you touched: what changed, what is broken, what is next.
- Open a PR with `Closes #N` and the label `area:F7`.
- If the PR touches migrations, auth, money or deploy scripts, start its title with `[RISKY]`.
- End with a 3-line summary: what you did, what the owner must run, what is next.
