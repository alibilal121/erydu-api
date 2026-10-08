# School isolation map

Agent: school-classes-enrollment
Date: 2026-10-03

## Scope and verification limits

This is a repository-only review of `main`. No live server, live database, production data, secrets, or real student/teacher/school records were accessed. Tests and CI were not run. Therefore live behavior is **not verified**.

The intended auth model is that the role is read from the database on every request and admin-only areas use the admin middleware. The agent scope permits code changes only in `services/school/studentService.js`; route/service/schema findings outside that file are reported to their owners rather than changed here.

## Data model observed

The school service uses `school_schools`, `school_classes`, `school_enrollments`, `school_student_curriculum`, `school_branches`, `school_grades`, `school_subjects`, `school_terms`, `school_units`, `school_lessons`, `school_items`, `school_attempts`, `school_lesson_completions`, `lesson_block_answers`, `school_mastery_states`, and school assessment tables.

## Isolation map

| Endpoint / service | Caller / scope check | Exact repository filter or check | A school-A user could read/change school-B data? | Status |
|---|---|---|---|---|
| `GET /school/grades` → `studentService.listGrades` | `auth` only | `SELECT ... FROM school_grades g`; no user/school predicate (`studentService.js`, `listGrades`) | Yes, but this is shared curriculum metadata rather than a school-specific record. If grades are intended to be global, this is OK. | OK* |
| `GET /school/grades/:gradeId/subjects` → `listSubjectsForGrade` | `auth`; branch loaded from caller's `school_student_curriculum` | `WHERE (t.branch_id IS NULL OR t.branch_id = ?)`; `gradeId` is caller-supplied and is not checked against the caller's enrolled grade/school (`studentService.js`, `listSubjectsForGrade`) | Yes: a caller can request another `gradeId`; branch matching does not establish school ownership. | GAP |
| `GET /school/grades/:gradeId/subjects/:subjectId/tree` → `subjectTree` | `auth`; `userId` is used only for progress | `WHERE t.grade_id = ? AND t.subject_id = ?`; units/lessons are selected from those IDs without school/enrollment ownership (`studentService.js`, `subjectTree`) | Yes: a caller can request another grade/subject and receive published lessons and content. | GAP |
| `GET /school/lessons/:lessonId` → `getLesson` | `auth`; marketplace branch has purchase gate | School lesson query is `WHERE l.id = ? LIMIT 1`; no caller-school/enrollment predicate (`studentService.js`, `getLesson`) | Yes: any authenticated user who knows another lesson ID can request its published lesson/items. | GAP |
| `POST /school/lessons/:lessonId/blocks/:blockId/answer` → `saveBlockAnswer` | `auth`; writes under `req.user.userId` | `INSERT ... lesson_block_answers (user_id, lesson_id, block_id, ...)`; no lesson-to-user-school check (`studentService.js`, `saveBlockAnswer`) | Yes: a user can write progress against a lesson outside their school/grade if they know its IDs. | GAP |
| `GET /school/lessons/:lessonId/blocks/answered` → `getBlockAnswers` | `auth`; rows restricted to caller user | `WHERE user_id = ? AND lesson_id = ?`; no lesson-to-school check (`studentService.js`, `getBlockAnswers`) | A user cannot read another user's answers through this endpoint, but can read their own answers for a lesson outside their school if the lesson ID is known. | GAP |
| `POST /school/attempts` → `logAttempt` | `auth`; attempt row uses caller user ID | Inserts caller `userId` but accepts caller-supplied `item_id`; no item-to-school/lesson authorization (`studentService.js`, `logAttempt`) | Yes: caller can record an attempt against an item outside their school. This also drives mastery/SRS for linked skills. | GAP |
| `GET /school/me/mastery` → `getMyMastery` | `auth`; mastery rows restricted to caller user | `WHERE m.user_id = ?`; no school predicate on `skill_id` (`studentService.js`, `getMyMastery`) | Caller cannot see another user's mastery here, but can accumulate mastery for cross-school skills via `logAttempt`. | GAP |
| `POST /school/me/enroll` → `enroll` | `auth`; writes caller user ID | Upserts `school_student_curriculum` by `user_id`, accepting caller-supplied `gradeId` and `branchId`; no validation that branch/grade belongs to caller's school (`studentService.js`, `enroll`) | Yes: caller can self-select a grade/branch outside their school; subsequent curriculum reads follow that selection. | GAP |
| `GET /school/me/curriculum` → `getMyCurriculum` | `auth`; curriculum row restricted to caller user | `WHERE user_id = ?`; purchased marketplace books restricted by `p.user_id = ?` | Own-row isolation is present, but the selected grade/branch itself is not proven to belong to the caller's school. | GAP |
| `GET /school/me/mistakes` | `auth`; mistake rows restricted to caller user | `WHERE lba.user_id = ?`; lesson content then loaded by stored lesson IDs, with no school/enrollment join | Cross-school content can be returned if the caller has cross-school lesson answers. | GAP |
| `GET /school/me/matching-pairs` | `auth`; grade loaded from caller curriculum | `WHERE t.grade_id = ?` after reading caller's selected grade; no school/enrollment predicate on lessons | Yes: combined with the caller-controlled curriculum grade, matching content can be selected outside their school. | GAP |
| `GET /school/branches` → `Branches.list` | `auth` only | `WHERE b.grade_id = ?` when supplied; otherwise no school predicate (`curriculumService.js`, `Branches.list`) | Yes for school-specific branches if branches are tenant-scoped. | GAP |
| `POST /school/lessons/:lessonId/finish` | `auth`; completion and side effects use caller user ID | Attempts/completions use `user_id = ? AND lesson_id = ?`; the lesson itself is fetched by ID without caller-school membership | Yes: caller can finish another school's lesson by ID and create progress/reward side effects for it. | GAP |
| `GET /school/assessments` | `auth` only | `assessmentService.list({status:'published'})`, optionally filters only by caller-supplied `grade_id`; no caller school/enrollment check | Yes if assessments are school-specific. | GAP |
| `POST /school/assessments/:id/start` | `auth`; creates attempt for caller user | `startAttempt` checks assessment exists/published, then inserts `(assessment_id,user_id)`; no caller-school check on assessment | Yes: caller can start a published assessment belonging to another school if the ID is known. | GAP |
| `GET /school/assessment-attempts/:id` | `auth` + explicit owner check | Route rejects when `a.user_id !== req.user.userId` (`curriculumPublicRoutes.js`, assessment-attempt route) | A user cannot read another user's attempt through this route, but the attempt's assessment school is not checked. | OK* |
| `POST /school/assessment-attempts/:id/submit` | `auth`; service checks attempt owner | `SELECT ... WHERE id = ? AND user_id = ? LIMIT 1` (`assessmentService.js`, `submitAttempt`) | Cross-school assessment ownership is not checked. | GAP |
| `GET /teacher/classes` → `schoolService.myClasses` | `auth` + role read from DB in `teacherOnly` | `WHERE c.teacher_id = ?` (`teacherRoutes.js`, `schoolService.js`) | A teacher sees only classes assigned to that teacher, but there is no explicit school predicate. If a teacher is attached to multiple schools, all assigned classes are returned. | OK* |
| `GET /teacher/classes/:id` | `auth` + role + teacher ownership | Route checks `c.teacher_id === req.user.userId` unless admin/developer; service fetches by class ID | Ordinary teacher cannot read another teacher's class. Admin/developer can read any class by design. | OK* |
| `schoolService.classProgress(classId)` | Called after teacher route ownership check, but service itself is ID-scoped | `WHERE e.class_id = ?`; progress aggregates are by enrolled user ID | Direct service callers or future routes could bypass the teacher ownership check; service is not independently school-scoped. | GAP |
| `/admin/schools/*` and `/admin/classes/*` → `schoolService` | `auth, admin` middleware | Admin route permits platform admin access; individual service queries are keyed by supplied school/class/enrollment IDs | Not tenant-isolated for school admins, but this appears to be a platform-admin surface. If school-scoped admins are expected, this is a GAP. | GAP* |
| `schoolService.getClass(id)` | No school predicate in service | `WHERE c.id = ?`; students are selected with `WHERE e.class_id = ?` | Any caller reaching this service can obtain the class and enrolled usernames/emails. Route-level admin/teacher checks are external. | GAP |
| `schoolService.enrollUser(classId, userIdentifier)` | No class-school/user-school check in service | Inserts `school_enrollments` by supplied class and resolved user | Yes if reachable without a correctly scoped route. Class ownership and user-school membership are not enforced in the service. | GAP |
| `schoolService.unenrollUser(enrollmentId)` | No school/actor check in service | `DELETE FROM school_enrollments WHERE id = ?` | Yes if reachable without an external authorization check: an enrollment ID alone is sufficient. | GAP |
| `schoolService.schoolAnalytics(schoolId)` | No actor/school check in service | All aggregates join through supplied `schoolId` | Yes if a school-scoped actor can supply another school ID. | GAP |

`OK*` means the specific route has a useful role/ownership check, but the repository review did not establish full school-tenant isolation for every path that reaches the underlying service.

## Main gaps requiring owner/security review

1. Student curriculum and lesson access is keyed by caller-supplied grade/subject/lesson IDs rather than a verified school/enrollment relationship.
2. Student writes (`enroll`, block answers, attempts, lesson finish) do not establish that the target curriculum object belongs to the caller's school.
3. Assessment start/submit does not establish that the assessment belongs to the caller's school; attempt reads only establish attempt ownership.
4. Teacher class access has route-level teacher ownership, but `classProgress`, `getClass`, `enrollUser`, `unenrollUser`, and analytics do not independently enforce actor/school ownership.
5. The admin school surface is platform-wide under `admin`; if admins are intentionally global this is expected, otherwise school-scoped admin authorization is missing.
6. `school_branches` are exposed by grade without a school predicate, so branch isolation depends on the data model being global rather than tenant-owned.

## Test coverage observed

The `__tests__/` directory was inspected for the existing test inventory. No live tests were executed in this run. A complete school-isolation test inventory was **not verified** from the returned directory listing; tests that prove cross-school denial for the endpoints above are not established by this review.

## Owner routing

- Findings in `services/school/studentService.js` are within this agent's allowed code file, but this run is report-first and does not weaken auth or make a risky security change without an explicit scoped fix.
- Findings in `routes/school/*`, `services/school/schoolService.js`, `services/school/curriculumService.js`, and `services/school/assessmentService.js` belong to their owners according to `docs/agents/OWNERSHIP.md`; this agent does not edit those files.
- Security/role-boundary findings are also surfaced to `f01-accounts-security` as required by the agent task.

## Not verified

- Live database tenant relationships and current production rows.
- Live HTTP behavior.
- CI results and test execution.
- Whether branches, curriculum, assessments, or schools are intentionally global rather than school-owned in every deployment.
- Whether any upstream middleware outside the inspected school routes adds tenant authorization.
