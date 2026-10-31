# API reference — endpoint inventory (origin/main @ fd5d59f)

Audited read-only from a detached worktree of `origin/main`. Line numbers are from that tree.

> Generated during the 2026-09-26 launch audit from `origin/main @ fd5d59f`, before the audit fixes. Changes made since then by the fix PRs:
> - **Admin gate:** `middleware/admin.js` no longer lets every teacher in. Teachers only get the areas in `TEACHER_AREAS` that match their feature_access.
> - **Admin endpoints:** `/admin/backup/restore` → 410; `/admin/impersonate` refuses admin/developer targets.
> - **Learning endpoints:** `/learning/exercises/:id` and `/learning/lessons/:id/exercises` need a login; `/learning/gamification/quests` returns an array.
> - **New endpoint:** `POST /users/me/logout-all`.
> - **2FA:** `/2fa/disable` and `/admin/2fa/disable` need a code.
> - **Uploads** accept only whitelisted media types.

## Mounting

- `server.js:53` `/api/legal` → legalRoutes; `server.js:54` `/api/admin/legal` → adminLegalRoutes. That second mount duplicates `routes/index.js:107`, which is dead.
- `server.js:55` `/api` → `routes/index.js`. Prefixes are resolved in the table below. `server.js:43` serves `/api/uploads` as static files; `server.js:40` serves `/docs` as static files.
- Global limiter: `server.js:46-51`, 3000 req / 15 min per IP on `/api/`. It applies to every row, so a row's "Rate limit" column shows only additional limiters.
- **Mount-chain effects** come from `router.use()` with no path, which runs for every request that enters that router:
  - `/admin` → adminRoutes (`index.js:109`, `router.use(auth, admin)`) runs before `/admin/assignments` (`index.js:115`). adminAssignmentRoutes has no auth of its own and inherits auth and admin from this chain.
  - `/admin/curriculum` → curriculumAdminRoutes (`router.use(auth, admin)`) is mounted before `/admin/curriculum/{skills,items,assessments,workflow}`. So workflowRoutes' `requireContentRole` only runs after the admin middleware, which accepts admin, developer and teacher.
  - `/learning` → pushRoutes (`router.use(auth)`) is mounted before learning-aliases. Any `/learning/*` request that learningRoutes does not match needs auth.
  - The routers mounted at `/` (practiceRoutes, matchMadnessRoutes, sideQuestRoutes and radioRoutes, each with `router.use(auth)`) apply auth to every unmatched `/api/*` request. Unknown paths therefore return 401 rather than 404.
  - `/admin/marketplace`: marketplaceLessonRoutes (`auth` plus `creator`, which accepts admin, developer and teacher) comes first, then marketplaceAdminRoutes (`auth` plus `adminOnly`, which accepts admin and developer).
  - `/admin/notifications` is mounted twice: adminNotificationRoutes, then notificationRoutes.
- **Unmounted (dead) route files**, 29 routes. They are listed at the bottom and excluded from the counts: adminSpeakingRoutes, aiLeaseRoutes, courseTreeRoutes, enrollRoutes, leagueRoutes, learningMediaRoutes, profileRoutes, speakingRoutes, staticRoutes.
- `middleware/validate.js` (express-validator) is **never used** by any route.

## Role middleware

| Middleware | Roles accepted | Source of role | 2FA |
|---|---|---|---|
| `middleware/admin.js` | admin, developer, **teacher** | JWT claim | Enforced only if an `admin_2fa` row exists. `/api/admin/2fa/*` is exempt. |
| `middleware/adminOnly.js` | admin, developer | JWT claim | Same as above |
| `adminAssignmentRoutes.js:6` inline `adminOnly` | admin only | JWT | none |
| `middleware/creator.js` / `marketplaceRoutes.js:9` `requireCreator` | admin, developer, teacher | JWT | none |
| `school/teacherRoutes.js:9` `teacherOnly` | teacher, admin, developer | **DB** | none |
| `middleware/contentRole.js` | admin/developer always; otherwise `users.content_role` in list | DB | none |
| `middleware/contentAccess.js` / adminLearningRoutes.js:75 gate | admin/dev; teacher needs a content_assignment. GETs pass freely. | JWT | none |
| `entitlementService.requireCourseAccess` | Free course, purchaser, or admin/dev. **No-op unless game setting `enforce_paid_courses`=1 (default 0).** | optional JWT | none |

## Counts

- Live routes: **752**. That is 751 router routes plus `GET /health` (server.js:57).
- auth = none: **43**. auth = optional (soft JWT): **2**. auth-only: 237. Role-gated: 470.
- Routes whose 500 path returns `err.message`: **722 of 751**. 389 of those do it inline in the handler (393 textual `status(500).json({ error: e.message })` occurrences in routes/). The rest do it through `wrap()` helpers or `middleware/errorHandler.js:6`, which also returns `err.message`.

## Legend

- **Auth:** `auth` means `middleware/auth.js`. It accepts **any** JWT carrying a userId, including the `pending2FA` temp token.
- **Role check:** "refs req.user.userId (heuristic)" means the handler references the caller's id. It does not prove ownership scoping. Bold notes are verified findings (see P1A-n).
- **Validation:** "manual" means the handler has at least one `status(400)` check.


## routes/admin2faRoutes.js  —  mount: `/api/admin/2fa`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/2fa/status` | admin2faRoutes.js:9 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/2fa/setup` | admin2faRoutes.js:15 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/2fa/enable` | admin2faRoutes.js:24 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/2fa/disable` | admin2faRoutes.js:32 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | **P1A-4 disables admin 2FA with no code; path exempt from 2FA gate**; 500 leaks err.message |
| POST | `/api/admin/2fa/verify` | admin2faRoutes.js:39 | auth | admin mw (admin,developer,teacher); inline role check; refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/adminAssignmentRoutes.js  —  mount: `/api/admin/assignments`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/assignments/by-user/:userId` | adminAssignmentRoutes.js:12 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | none | global | 500 leaks err.message |
| GET | `/api/admin/assignments/effective/:userId` | adminAssignmentRoutes.js:20 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | none | global | 500 leaks err.message |
| GET | `/api/admin/assignments/by-content` | adminAssignmentRoutes.js:28 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | manual | global | 500 leaks err.message |
| GET | `/api/admin/assignments/workload` | adminAssignmentRoutes.js:38 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | none | global | 500 leaks err.message |
| GET | `/api/admin/assignments/check` | adminAssignmentRoutes.js:46 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | manual | global | 500 leaks err.message |
| GET | `/api/admin/assignments/tree-hint` | adminAssignmentRoutes.js:57 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | manual | global | 500 leaks err.message |
| POST | `/api/admin/assignments` | adminAssignmentRoutes.js:67 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited; refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/assignments/:id` | adminAssignmentRoutes.js:87 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | none | global | 500 leaks err.message |
| DELETE | `/api/admin/assignments` | adminAssignmentRoutes.js:96 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | manual | global | 500 leaks err.message |
| GET | `/api/admin/assignments/browse` | adminAssignmentRoutes.js:117 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | adminOnly(inline: admin); admin mw inherited | manual | global | 500 leaks err.message |
| GET | `/api/admin/assignments/me` | adminAssignmentRoutes.js:152 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | admin mw inherited; refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/admin/assignments/me/effective` | adminAssignmentRoutes.js:162 | auth (inherited: adminRoutes router.use(auth,admin) at /admin runs first) | admin mw inherited; refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/adminChatRoutes.js  —  mount: `/api/admin/chat`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/chat/stats` | adminChatRoutes.js:9 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/chat/conversations` | adminChatRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/chat/messages` | adminChatRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **teacher can read all private messages**; 500 leaks err.message |
| DELETE | `/api/admin/chat/messages/:id` | adminChatRoutes.js:30 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/chat/ban` | adminChatRoutes.js:37 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/chat/ban/:userId` | adminChatRoutes.js:46 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/chat/bans` | adminChatRoutes.js:53 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/chat/blocks` | adminChatRoutes.js:60 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/chat/blocks/:blockerId/:blockedId` | adminChatRoutes.js:77 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/chat/reports` | adminChatRoutes.js:88 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PATCH | `/api/admin/chat/reports/:id` | adminChatRoutes.js:117 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |

## routes/adminEmailRoutes.js  —  mount: `/api/admin/email`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/email/settings` | adminEmailRoutes.js:19 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/email/settings` | adminEmailRoutes.js:27 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/email/test` | adminEmailRoutes.js:43 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/admin/email/log` | adminEmailRoutes.js:59 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/email/stats` | adminEmailRoutes.js:75 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/email/templates` | adminEmailRoutes.js:92 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/email/templates/:type` | adminEmailRoutes.js:100 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/email/templates/:type` | adminEmailRoutes.js:109 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/email/templates/:type/reset` | adminEmailRoutes.js:123 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/email/templates/:type/preview` | adminEmailRoutes.js:132 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminGameSettingsRoutes.js  —  mount: `/api/admin/game-settings`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/game-settings` | adminGameSettingsRoutes.js:17 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/game-settings` | adminGameSettingsRoutes.js:31 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminGamificationConfigRoutes.js  —  mount: `/api/admin/gamification-config`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/gamification-config/settings` | adminGamificationConfigRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/gamification-config/settings` | adminGamificationConfigRoutes.js:43 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/adminGuidebookRoutes.js  —  mount: `/api/admin/guidebooks`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/guidebooks` | adminGuidebookRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/guidebooks/:id` | adminGuidebookRoutes.js:37 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/guidebooks` | adminGuidebookRoutes.js:63 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/guidebooks/:id` | adminGuidebookRoutes.js:84 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/guidebooks/:id` | adminGuidebookRoutes.js:103 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/guidebooks/units/available` | adminGuidebookRoutes.js:113 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminIntegrationRoutes.js  —  mount: `/api/admin/integrations`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/integrations/recaptcha` | adminIntegrationRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/integrations/recaptcha` | adminIntegrationRoutes.js:26 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/admin/integrations/google` | adminIntegrationRoutes.js:34 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/integrations/google` | adminIntegrationRoutes.js:39 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/admin/integrations/apple` | adminIntegrationRoutes.js:47 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/integrations/apple` | adminIntegrationRoutes.js:52 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/admin/integrations/sms` | adminIntegrationRoutes.js:60 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/integrations/sms` | adminIntegrationRoutes.js:65 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/integrations/sms/test` | adminIntegrationRoutes.js:72 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/integrations/sms/log` | adminIntegrationRoutes.js:81 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/integrations/status` | adminIntegrationRoutes.js:92 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminLanguageRoutes.js  —  mount: `/api/admin/i18n`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/i18n/languages` | adminLanguageRoutes.js:11 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/i18n/languages` | adminLanguageRoutes.js:36 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/i18n/languages/:code` | adminLanguageRoutes.js:57 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/i18n/languages/:code` | adminLanguageRoutes.js:84 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/i18n/languages/:code/translations` | adminLanguageRoutes.js:98 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/i18n/languages/:code/translations` | adminLanguageRoutes.js:137 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/i18n/stats` | adminLanguageRoutes.js:180 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/i18n/languages/:code/auto-translate` | adminLanguageRoutes.js:214 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| POST | `/api/admin/i18n/translate-one` | adminLanguageRoutes.js:293 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/i18n/translation-settings` | adminLanguageRoutes.js:306 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/i18n/translation-settings` | adminLanguageRoutes.js:328 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminLearningRoutes.js  —  mount: `/api/admin/learning`  —  router.use: `router.use(auth, admin) router.use(async (req, res, next)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/learning/courses` | adminLearningRoutes.js:124 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/courses/:id` | adminLearningRoutes.js:154 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/courses` | adminLearningRoutes.js:165 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/learning/courses/:id` | adminLearningRoutes.js:189 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/courses/:id` | adminLearningRoutes.js:214 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/courses/:courseId/units` | adminLearningRoutes.js:227 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/units/:id` | adminLearningRoutes.js:243 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/units` | adminLearningRoutes.js:253 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/learning/units/:id` | adminLearningRoutes.js:274 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/units/:id` | adminLearningRoutes.js:293 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/courses/:courseId/units/reorder` | adminLearningRoutes.js:303 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/learning/units/:unitId/lessons` | adminLearningRoutes.js:323 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/lessons/:id` | adminLearningRoutes.js:339 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/lessons` | adminLearningRoutes.js:349 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/learning/lessons/:id` | adminLearningRoutes.js:372 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/lessons/:id` | adminLearningRoutes.js:417 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/lessons/:lessonId/exercises` | adminLearningRoutes.js:430 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/exercises/:id` | adminLearningRoutes.js:442 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/exercises` | adminLearningRoutes.js:452 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |
| PUT | `/api/admin/learning/exercises/:id` | adminLearningRoutes.js:486 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; touches correct_answer |
| DELETE | `/api/admin/learning/exercises/:id` | adminLearningRoutes.js:522 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/stats` | adminLearningRoutes.js:535 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/lessons/:lessonId/exercises/reorder` | adminLearningRoutes.js:553 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| POST | `/api/admin/learning/lessons/:lessonId/exercises/bulk` | adminLearningRoutes.js:580 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; template SQL w/ req data?; touches correct_answer |
| POST | `/api/admin/learning/units/:unitId/lessons/reorder` | adminLearningRoutes.js:662 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| POST | `/api/admin/learning/units/:unitId/lessons/reorder` | adminLearningRoutes.js:681 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| POST | `/api/admin/learning/units/:unitId/lessons/reorder` | adminLearningRoutes.js:700 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/learning/courses/:courseId/export` | adminLearningRoutes.js:719 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/courses/import` | adminLearningRoutes.js:771 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |

## routes/adminLegalRoutes.js  —  mount: `/api/admin/legal`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/legal` | adminLegalRoutes.js:63 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/legal/slug-check` | adminLegalRoutes.js:83 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/legal/:id` | adminLegalRoutes.js:100 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/legal` | adminLegalRoutes.js:107 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/legal/:id` | adminLegalRoutes.js:133 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/legal/:id` | adminLegalRoutes.js:176 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/adminNotificationRoutes.js  —  mount: `/api/admin/notifications`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/notifications/settings` | adminNotificationRoutes.js:11 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/notifications/settings` | adminNotificationRoutes.js:29 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/admin/notifications/test` | adminNotificationRoutes.js:61 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/notifications/broadcast` | adminNotificationRoutes.js:88 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/notifications/campaigns` | adminNotificationRoutes.js:186 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/admin/notifications/campaigns` | adminNotificationRoutes.js:219 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/notifications/campaigns/:id/send` | adminNotificationRoutes.js:244 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/notifications/campaigns/:id` | adminNotificationRoutes.js:338 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/notifications/stats` | adminNotificationRoutes.js:348 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/notifications/log` | adminNotificationRoutes.js:375 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminRadioRoutes.js  —  mount: `/api/admin/radio`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/radio/episodes` | adminRadioRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/radio/episodes/:id` | adminRadioRoutes.js:41 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/radio/episodes` | adminRadioRoutes.js:83 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/radio/episodes/:id` | adminRadioRoutes.js:145 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/radio/episodes/:id` | adminRadioRoutes.js:210 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminRoleplayRoutes.js  —  mount: `/api/admin/roleplay`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/roleplay/access-rules` | adminRoleplayRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/roleplay/access-rules` | adminRoleplayRoutes.js:19 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/admin/roleplay/xp-tiers` | adminRoleplayRoutes.js:61 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/roleplay/xp-tiers` | adminRoleplayRoutes.js:72 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/roleplay/xp-tiers/:id` | adminRoleplayRoutes.js:90 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/roleplay/xp-tiers/:id` | adminRoleplayRoutes.js:111 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/roleplay/scenarios` | adminRoleplayRoutes.js:121 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/roleplay/stats` | adminRoleplayRoutes.js:138 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/adminRoutes.js  —  mount: `/api/admin`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/health` | adminRoutes.js:13 | auth | admin mw (admin,developer,teacher) | none | global |  |
| GET | `/api/admin/users` | adminRoutes.js:39 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| POST | `/api/admin/users` | adminRoutes.js:40 | auth | admin mw (admin,developer,teacher) | none | global | **createUser has inline admin-only check (controller:52)**; 500 leaks err.message (next(err)→errorHandler) |
| PUT | `/api/admin/users/role` | adminRoutes.js:41 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-2 teacher can set any user's role (incl. self→admin); role not validated**; 500 leaks err.message (next(err)→errorHandler) |
| PUT | `/api/admin/users/:userId/features` | adminRoutes.js:42 | auth | admin mw (admin,developer,teacher) | none | global | **teacher can set feature access for any user**; 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/admin/me/features` | adminRoutes.js:43 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/admin/widgets` | adminRoutes.js:44 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/admin/submissions` | adminRoutes.js:45 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/admin/activity` | adminRoutes.js:46 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/admin/backup` | adminRoutes.js:49 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | **P1A-3 teacher can dump users table incl. password_hash**; 500 leaks err.message |
| POST | `/api/admin/backup/restore` | adminRoutes.js:71 | auth | admin mw (admin,developer,teacher) | manual | global | **P1A-3 teacher can wipe/restore users table; table/col names from body keys**; 500 leaks err.message |
| POST | `/api/admin/impersonate/:userId` | adminRoutes.js:112 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | **P1A-1 teacher can impersonate any user incl. admin**; 500 leaks err.message |
| POST | `/api/admin/impersonate/stop` | adminRoutes.js:136 | auth | admin mw (admin,developer,teacher) | none | global |  |
| GET | `/api/admin/admin-activity` | adminRoutes.js:141 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/analytics/charts` | adminRoutes.js:159 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/content/prompts` | adminRoutes.js:212 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/content/prompts` | adminRoutes.js:241 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/dashboard/signups-trend` | adminRoutes.js:266 | auth | admin mw (admin,developer,teacher) | none | global |  |
| GET | `/api/admin/dashboard/recent-activity` | adminRoutes.js:285 | auth | admin mw (admin,developer,teacher) | none | global |  |

## routes/adminSpeakingRoutes.js  —  mount: `(UNMOUNTED)`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/pending` | adminSpeakingRoutes.js:13 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/all` | adminSpeakingRoutes.js:45 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| POST | `/:id/grade` | adminSpeakingRoutes.js:67 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/aiLeaseRoutes.js  —  mount: `(UNMOUNTED)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/lease` | aiLeaseRoutes.js:29 | cliAuth (shared secret) | none | manual | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/status` | aiLeaseRoutes.js:57 | cliAuth (shared secret) | none | none | global | 500 leaks err.message; UNMOUNTED/dead |
| POST | `/log-usage` | aiLeaseRoutes.js:75 | cliAuth (shared secret) | none | none | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/aiRoutes.js  —  mount: `/api/admin/ai`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/ai/settings` | aiRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/ai/settings` | aiRoutes.js:23 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/ai/test` | aiRoutes.js:48 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/ai/generate/vocabulary` | aiRoutes.js:62 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/ai/generate/exercises` | aiRoutes.js:82 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/ai/generate/story` | aiRoutes.js:101 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/ai/apply/vocabulary` | aiRoutes.js:124 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| POST | `/api/admin/ai/apply/exercises` | aiRoutes.js:149 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |
| POST | `/api/admin/ai/apply/story` | aiRoutes.js:175 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/ai/history` | aiRoutes.js:206 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/aiSettingsRoutes.js  —  mount: `/api/admin/ai`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/ai/settings` | aiSettingsRoutes.js:12 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/ai/keys/:provider` | aiSettingsRoutes.js:22 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/ai/keys/:provider` | aiSettingsRoutes.js:44 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/admin/ai/keys/:provider/test` | aiSettingsRoutes.js:61 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/ai/settings` | aiSettingsRoutes.js:76 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/authOAuthRoutes.js  —  mount: `/api/auth`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/auth/google` | authOAuthRoutes.js:26 | none | none | manual | oauthLimiter | 500 leaks err.message |
| POST | `/api/auth/apple` | authOAuthRoutes.js:61 | none | none | manual | oauthLimiter | 500 leaks err.message |
| GET | `/api/auth/providers` | authOAuthRoutes.js:95 | none | none | none | global | 500 leaks err.message |
| GET | `/api/auth/google/client-id` | authOAuthRoutes.js:110 | none | none | none | global | 500 leaks err.message |
| GET | `/api/auth/apple/client-id` | authOAuthRoutes.js:117 | none | none | none | global | 500 leaks err.message |

## routes/authSmsRoutes.js  —  mount: `/api/auth/sms`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/auth/sms/send-otp` | authSmsRoutes.js:29 | none | none | manual | sendLimiter | 500 leaks err.message |
| POST | `/api/auth/sms/verify-otp` | authSmsRoutes.js:57 | optional | none | manual | verifyLimiter | **optional auth: links phone to token's user**; 500 leaks err.message |
| POST | `/api/auth/sms/unlink` | authSmsRoutes.js:90 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/blockRoutes.js  —  mount: `/api/users`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/users/blocked` | blockRoutes.js:16 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/users/:id/block` | blockRoutes.js:23 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/users/:id/block` | blockRoutes.js:33 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/users/:id/is-blocked` | blockRoutes.js:42 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/chatRoutes.js  —  mount: `/api/chat`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/chat/conversations` | chatRoutes.js:10 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/chat/conversations` | chatRoutes.js:18 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/conversations/:id` | chatRoutes.js:84 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/chat/conversations/:id/messages` | chatRoutes.js:92 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/messages` | chatRoutes.js:102 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; template SQL w/ req data? |
| GET | `/api/chat/search` | chatRoutes.js:128 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/mute` | chatRoutes.js:140 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/messages/:id/pin` | chatRoutes.js:161 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/conversations/:id/pinned` | chatRoutes.js:174 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/messages/:id/star` | chatRoutes.js:181 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/starred` | chatRoutes.js:189 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/read` | chatRoutes.js:196 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/chat/messages/:id` | chatRoutes.js:206 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/leave` | chatRoutes.js:214 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; template SQL w/ req data? |
| POST | `/api/chat/conversations/:id/add` | chatRoutes.js:236 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| PUT | `/api/chat/conversations/:id` | chatRoutes.js:297 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; template SQL w/ req data? |
| PUT | `/api/chat/conversations/:id/participants/:userId/role` | chatRoutes.js:312 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; template SQL w/ req data? |
| DELETE | `/api/chat/conversations/:id` | chatRoutes.js:327 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; template SQL w/ req data? |
| DELETE | `/api/chat/conversations/:id/participants/:userId` | chatRoutes.js:351 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/unread-count` | chatRoutes.js:359 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/chat/messages/:id/reactions` | chatRoutes.js:368 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/conversations/:id/info` | chatRoutes.js:397 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/chat/conversations/:id/media` | chatRoutes.js:475 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/favorite` | chatRoutes.js:512 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/archive` | chatRoutes.js:528 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/conversations/:id/export` | chatRoutes.js:545 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/chat/messages/bulk-delete` | chatRoutes.js:637 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/users/:id/block` | chatRoutes.js:662 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/chat/users/:id/block` | chatRoutes.js:680 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/chat/blocks` | chatRoutes.js:693 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/chat/users/:id/block-status` | chatRoutes.js:714 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/unread` | chatRoutes.js:732 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/clear` | chatRoutes.js:746 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/report` | chatRoutes.js:768 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/chat/conversations/:id/pin` | chatRoutes.js:809 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/courseTreeRoutes.js  —  mount: `(UNMOUNTED)`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/:courseId/tree` | courseTreeRoutes.js:13 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; touches correct_answer; UNMOUNTED/dead |

## routes/dashboardRoutes.js  —  mount: `/api/admin/dashboard`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/dashboard/stats` | dashboardRoutes.js:12 | auth | admin mw (admin,developer,teacher) | none | global |  |
| GET | `/api/admin/dashboard/signups-trend` | dashboardRoutes.js:62 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/dashboard/recent-activity` | dashboardRoutes.js:80 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/dashboard/school-overview` | dashboardRoutes.js:120 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/dashboard/economy` | dashboardRoutes.js:203 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/enrollRoutes.js  —  mount: `(UNMOUNTED)`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/enrolled` | enrollRoutes.js:11 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| POST | `/enroll` | enrollRoutes.js:31 | auth | courseAccess (entitlement); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; UNMOUNTED/dead |
| POST | `/activate` | enrollRoutes.js:63 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; UNMOUNTED/dead |
| DELETE | `/enroll/:courseId` | enrollRoutes.js:81 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/learn-path` | enrollRoutes.js:110 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/gamificationRoutes.js  —  mount: `/api/admin/gamification`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/gamification/xp-rules` | gamificationRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/gamification/xp-rules/:id` | gamificationRoutes.js:22 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/gamification/xp-rules` | gamificationRoutes.js:40 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/gamification/xp-rules/:id` | gamificationRoutes.js:58 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/gamification/quests` | gamificationRoutes.js:70 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/gamification/quests` | gamificationRoutes.js:85 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/gamification/quests/:id` | gamificationRoutes.js:104 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/gamification/quests/:id` | gamificationRoutes.js:124 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/gamification/leaderboard/config` | gamificationRoutes.js:135 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/gamification/leaderboard/config` | gamificationRoutes.js:142 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/gamification/leaderboard/preview` | gamificationRoutes.js:164 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/gamification/leaderboard/snapshot` | gamificationRoutes.js:194 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/gamification/leaderboard/snapshots` | gamificationRoutes.js:221 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/gamification/streak-settings` | gamificationRoutes.js:238 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/gamification/streak-settings` | gamificationRoutes.js:245 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/gamification/streak/adjust` | gamificationRoutes.js:264 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/gamification/overview` | gamificationRoutes.js:323 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/gemStoreRoutes.js  —  mount: `/api/learning/gem-store`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/learning/gem-store/items` | gemStoreRoutes.js:49 | auth | none | none | global |  |
| POST | `/api/learning/gem-store/purchase` | gemStoreRoutes.js:54 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/homeSummaryRoutes.js  —  mount: `/api/home-summary`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/home-summary` | homeSummaryRoutes.js:19 | auth | refs req.user.userId (heuristic) | none | global |  |

## routes/index.js  —  mount: `/api`  —  router.use: `router.use('/rewards', rewardsRoutes) router.use('/widgets', widgetRoutes) router.use('/submissions', submissionRoutes) router.use('/installs', installRoutes) router.use('/points', pointRoutes) router.use('/users', userRoutes) router.use('/user', userPrefsRoutes) router.use('/auth', passwordResetRoutes) router.use('/settings', settingRoutes) router.use('/tasks', taskRoutes) router.use('/wins', winRoutes) router.use('/media', mediaRoutes) router.use('/learning/gem-store', require('./gemStoreRoutes') router.use('/learning/review', require('./vocabReviewRoutes') router.use('/learning', learningRoutes) router.use('/learning', pushRoutes) router.use('/learning', require('./learning-aliases') router.use('/home-summary', homeSummaryRoutes) router.use('/admin/learning/questions', questionBankRoutes) router.use('/admin/learning/vocabulary', vocabularyRoutes) router.use('/admin/learning/stories', storyRoutes) router.use('/admin/learning', learningToolsRoutes) router.use('/admin/learning', learningMetaRoutes) router.use('/admin/learning', adminLearningRoutes) router.use('/admin/insights', learnerInsightsRoutes) router.use('/gamification', userGamificationRoutes) router.use('/admin/gamification', gamificationRoutes) router.use('/admin/game-settings', adminGameSettingsRoutes) router.use('/admin/gamification-config', adminGamificationConfigRoutes) router.use('/admin/notifications', adminNotificationRoutes) router.use('/admin/email', adminEmailRoutes) router.use('/admin/integrations', adminIntegrationRoutes) router.use('/auth', authOAuthRoutes) router.use('/auth/sms', authSmsRoutes) router.use('/2fa', user2faRoutes) router.use('/admin/notifications', notificationRoutes) router.use('/notifications', userNotificationRoutes) router.use('/users', blockRoutes) router.use('/i18n', languageRoutes) router.use('/admin/i18n', adminLanguageRoutes) router.use('/social', socialRoutes) router.use('/admin/2fa', admin2faRoutes) router.use('/admin/ai', aiRoutes) router.use('/admin/upload', uploadRoutes) router.use('/admin/dashboard', dashboardRoutes) router.use('/payments', paymentRoutes) router.use('/marketplace', marketplaceRoutes) router.use('/admin/marketplace', marketplaceLessonRoutes) router.use('/admin/marketplace', marketplaceAdminRoutes) router.use('/practice', roleplayRoutes) router.use('/chat', chatRoutes) router.use('/admin/chat', adminChatRoutes) router.use('/adventure', adventureRoutes.user) router.use('/admin/adventure', adventureRoutes.admin) router.use('/admin/curriculum', schoolRoutes.admin) router.use('/admin/curriculum/skills', schoolRoutes.skillAdmin) router.use('/admin/curriculum/items', schoolRoutes.itemAdmin) router.use('/admin/curriculum/assessments', schoolRoutes.assessmentAdmin) router.use('/admin/curriculum/workflow', require('./school/workflowRoutes') router.use('/admin/schools', require('./school/schoolAdminRoutes') router.use('/teacher', require('./school/teacherRoutes') router.use('/school', schoolRoutes.public) router.use('/admin/radio', require('./adminRadioRoutes') router.use('/admin/roleplay', require('./adminRoleplayRoutes') router.use('/admin/guidebooks', require('./adminGuidebookRoutes') router.use('/admin/legal', require('./adminLegalRoutes') router.use('/admin/ai', require('./aiSettingsRoutes') router.use('/admin', adminRoutes) router.use('/', require('./practiceRoutes') router.use('/', require('./matchMadnessRoutes') router.use('/', require('./sideQuestRoutes') router.use('/', require('./radioRoutes') router.use('/admin/assignments', adminAssignmentRoutes)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/health` | index.js:7 | none | none | none | global |  |

## routes/installRoutes.js  —  mount: `/api/installs`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/installs` | installRoutes.js:8 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |

## routes/languageRoutes.js  —  mount: `/api/i18n`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/i18n/languages` | languageRoutes.js:6 | none | none | none | global | 500 leaks err.message |
| GET | `/api/i18n/translations/:lang` | languageRoutes.js:28 | none | none | none | global | 500 leaks err.message |

## routes/leagueRoutes.js  —  mount: `(UNMOUNTED)`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/league` | leagueRoutes.js:9 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/league/history` | leagueRoutes.js:20 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/learnerInsightsRoutes.js  —  mount: `/api/admin/insights`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/insights/users` | learnerInsightsRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; SET ? (mass assign?); touches correct_answer |
| GET | `/api/admin/insights/users/:id/progress` | learnerInsightsRoutes.js:64 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/insights/users/:id/accuracy` | learnerInsightsRoutes.js:139 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/insights/achievements` | learnerInsightsRoutes.js:168 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/insights/achievements` | learnerInsightsRoutes.js:185 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/insights/achievements/:id` | learnerInsightsRoutes.js:207 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/admin/insights/achievements/:id` | learnerInsightsRoutes.js:230 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/insights/achievements/:id/grant` | learnerInsightsRoutes.js:238 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/admin/insights/enrollments/course/:courseId` | learnerInsightsRoutes.js:254 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/insights/enrollments` | learnerInsightsRoutes.js:267 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/insights/enrollments/:id` | learnerInsightsRoutes.js:279 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/insights/speaking/pending` | learnerInsightsRoutes.js:290 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/insights/speaking/all` | learnerInsightsRoutes.js:308 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/insights/speaking/:id/grade` | learnerInsightsRoutes.js:323 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/admin/insights/cohorts/weekly` | learnerInsightsRoutes.js:342 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; touches correct_answer |

## routes/learning-aliases.js  —  mount: `/api/learning`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/learning/roleplay/scenarios/:id` | learning-aliases.js:27 | auth | none | none | global | 500 leaks err.message |
| POST | `/api/learning/roleplay/sessions` | learning-aliases.js:35 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/learning/roleplay/sessions/:id` | learning-aliases.js:50 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/roleplay/scenarios/:id/sessions` | learning-aliases.js:61 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/roleplay/sessions/:id/message` | learning-aliases.js:108 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/learning/speaking/prompts/:id` | learning-aliases.js:161 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/speaking/submissions` | learning-aliases.js:183 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/learning/stories/:id` | learning-aliases.js:217 | auth | none | none | global | 500 leaks err.message |
| GET | `/api/learning/stories/:id/lines` | learning-aliases.js:225 | auth | none | none | global | 500 leaks err.message |
| POST | `/api/learning/stories/:id/complete` | learning-aliases.js:238 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/guidebook/:unitId` | learning-aliases.js:252 | auth | none | none | global | 500 leaks err.message |
| POST | `/api/learning/match-madness/score` | learning-aliases.js:272 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/side-quests/:id/start` | learning-aliases.js:286 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/side-quests/:id/submit` | learning-aliases.js:299 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/radio/episodes/:id/play` | learning-aliases.js:319 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/learningMediaRoutes.js  —  mount: `(UNMOUNTED)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/lessons/:lessonId/exercises` | learningMediaRoutes.js:31 | auth | none | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/exercises/:id` | learningMediaRoutes.js:44 | auth | none | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/courses/:courseId/stories` | learningMediaRoutes.js:58 | auth | none | none | global | UNMOUNTED/dead |
| GET | `/stories/:id` | learningMediaRoutes.js:87 | auth | none | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/courses/:courseId/vocabulary` | learningMediaRoutes.js:137 | auth | none | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/courses/:courseId/vocabulary/search` | learningMediaRoutes.js:170 | auth | none | none | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/learningMetaRoutes.js  —  mount: `/api/admin/learning`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/learning/tags` | learningMetaRoutes.js:13 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/tags` | learningMetaRoutes.js:20 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/tags/:id` | learningMetaRoutes.js:35 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/tags/attach` | learningMetaRoutes.js:43 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/tags/detach` | learningMetaRoutes.js:55 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/tags/entity/:entityType/:entityId` | learningMetaRoutes.js:67 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/prerequisites/:entityType/:entityId` | learningMetaRoutes.js:83 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/prerequisites` | learningMetaRoutes.js:93 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/prerequisites/:id` | learningMetaRoutes.js:108 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/learningRoutes.js  —  mount: `/api/learning`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/learning/courses` | learningRoutes.js:18 | none | none | none | global | 500 leaks err.message |
| GET | `/api/learning/courses/:id` | learningRoutes.js:28 | none | none | none | global | 500 leaks err.message |
| GET | `/api/learning/courses/:courseId/units` | learningRoutes.js:43 | none | none | none | global | 500 leaks err.message |
| GET | `/api/learning/units/:id` | learningRoutes.js:56 | none | none | none | global | 500 leaks err.message |
| GET | `/api/learning/units/:unitId/lessons` | learningRoutes.js:71 | optional | none | none | global | **soft JWT verify falls back to 'dev-secret' if JWT_SECRET unset (L78-83)**; 500 leaks err.message |
| GET | `/api/learning/lessons/:id` | learningRoutes.js:126 | none | none | none | global | **no courseAccess gate on lesson**; 500 leaks err.message |
| GET | `/api/learning/lessons/:lessonId/exercises` | learningRoutes.js:141 | none | courseAccess (entitlement) | none | global | **P1A-10 returns correct_answer (SELECT *) unauthenticated; courseAccess off by default**; 500 leaks err.message |
| GET | `/api/learning/exercises/:id` | learningRoutes.js:154 | none | courseAccess (entitlement) | none | global | **P1A-10 returns correct_answer unauthenticated**; 500 leaks err.message |
| POST | `/api/learning/exercises/:id/submit` | learningRoutes.js:167 | auth | courseAccess (entitlement) | none | global | 500 leaks err.message; touches correct_answer |
| GET | `/api/learning/progress` | learningRoutes.js:190 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/progress/attempt/:lessonId` | learningRoutes.js:286 | auth | courseAccess (entitlement); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/progress/attempt/:lessonId` | learningRoutes.js:318 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| DELETE | `/api/learning/progress/attempt/:lessonId` | learningRoutes.js:340 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/progress/hearts` | learningRoutes.js:358 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/progress/hearts/lose` | learningRoutes.js:368 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/progress/hearts/refill` | learningRoutes.js:380 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/progress/lesson/:lessonId` | learningRoutes.js:390 | auth | courseAccess (entitlement); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/achievements` | learningRoutes.js:706 | none | none | none | global | 500 leaks err.message |
| GET | `/api/learning/achievements/user` | learningRoutes.js:716 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/daily-goal` | learningRoutes.js:736 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/leaderboard` | learningRoutes.js:784 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/profile/stats` | learningRoutes.js:847 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/profile/streak-calendar` | learningRoutes.js:888 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/profile/activity` | learningRoutes.js:934 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/gamification/summary` | learningRoutes.js:952 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/gamification/quests` | learningRoutes.js:1000 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/league` | learningRoutes.js:1018 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/league/history` | learningRoutes.js:1036 | auth | none | none | global |  |
| GET | `/api/learning/practice/summary` | learningRoutes.js:1041 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/practice/mistakes` | learningRoutes.js:1050 | auth | refs req.user.userId (heuristic) | none | global | touches correct_answer |
| GET | `/api/learning/match-madness/pairs` | learningRoutes.js:1067 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/match-madness/leaderboard` | learningRoutes.js:1079 | auth | none | none | global |  |
| GET | `/api/learning/side-quests` | learningRoutes.js:1093 | auth | none | none | global |  |
| GET | `/api/learning/radio/episodes` | learningRoutes.js:1101 | auth | none | none | global |  |
| GET | `/api/learning/speaking/prompts` | learningRoutes.js:1113 | auth | none | none | global |  |
| GET | `/api/learning/speaking/submissions` | learningRoutes.js:1121 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/roleplay/scenarios` | learningRoutes.js:1134 | auth | none | none | global |  |
| GET | `/api/learning/vocabulary` | learningRoutes.js:1143 | auth | refs req.user.userId (heuristic) | none | global |  |
| GET | `/api/learning/stories` | learningRoutes.js:1162 | auth | none | none | global |  |

## routes/learningToolsRoutes.js  —  mount: `/api/admin/learning`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/learning/analytics/overview` | learningToolsRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/analytics/courses` | learningToolsRoutes.js:45 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/analytics/hardest-questions` | learningToolsRoutes.js:62 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; touches correct_answer |
| GET | `/api/admin/learning/analytics/daily` | learningToolsRoutes.js:85 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; touches correct_answer |
| GET | `/api/admin/learning/analytics/activity` | learningToolsRoutes.js:103 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/courses/:id/duplicate` | learningToolsRoutes.js:129 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |
| POST | `/api/admin/learning/import/course` | learningToolsRoutes.js:206 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |
| GET | `/api/admin/learning/export/course/:id` | learningToolsRoutes.js:284 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/legalRoutes.js  —  mount: `/api/legal`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/legal/pages` | legalRoutes.js:18 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/legal/pages/:slug` | legalRoutes.js:37 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/marketplaceRoutes.js  —  mount: `/api/marketplace`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/marketplace/books` | marketplaceRoutes.js:15 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/categories` | marketplaceRoutes.js:27 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/books/featured` | marketplaceRoutes.js:31 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/books/trending` | marketplaceRoutes.js:35 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/books/:id/view` | marketplaceRoutes.js:39 | none | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/books/:id` | marketplaceRoutes.js:47 | none | refs req.user.userId (heuristic) | none | global | **returns draft/pending books (no status filter)**; 500 leaks err.message |
| GET | `/api/marketplace/creator/profile` | marketplaceRoutes.js:60 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/marketplace/creator/profile` | marketplaceRoutes.js:61 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/books` | marketplaceRoutes.js:62 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/books` | marketplaceRoutes.js:63 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/marketplace/creator/books/:id` | marketplaceRoutes.js:64 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/books/:id/submit` | marketplaceRoutes.js:65 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/earnings` | marketplaceRoutes.js:66 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/books/:id/checkout` | marketplaceRoutes.js:68 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/books/:id/reviews` | marketplaceRoutes.js:77 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/books/:id/reviews` | marketplaceRoutes.js:86 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/marketplace/reviews/:id` | marketplaceRoutes.js:115 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/reviews/:id/helpful` | marketplaceRoutes.js:119 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/wishlist` | marketplaceRoutes.js:124 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/books/:id/wishlist` | marketplaceRoutes.js:128 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/marketplace/books/:id/wishlist` | marketplaceRoutes.js:132 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/books/:id/preview` | marketplaceRoutes.js:137 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/books/:id/progress` | marketplaceRoutes.js:144 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/books/:id/progress` | marketplaceRoutes.js:148 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/in-progress` | marketplaceRoutes.js:154 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/lessons/:id/preview` | marketplaceRoutes.js:159 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/analytics/overview` | marketplaceRoutes.js:165 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/analytics/timeseries` | marketplaceRoutes.js:169 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/analytics/books` | marketplaceRoutes.js:174 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/analytics/books/:id` | marketplaceRoutes.js:178 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/teacher/apply` | marketplaceRoutes.js:184 | auth | inline role check; refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/teacher/application` | marketplaceRoutes.js:243 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/teachers` | marketplaceRoutes.js:255 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/teachers/:username` | marketplaceRoutes.js:260 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/avatar` | marketplaceRoutes.js:268 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/stripe/status` | marketplaceRoutes.js:279 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/stripe/onboard` | marketplaceRoutes.js:297 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/stripe/dashboard-link` | marketplaceRoutes.js:317 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/coupons/validate` | marketplaceRoutes.js:325 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/marketplace/creator/coupons` | marketplaceRoutes.js:338 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/coupons` | marketplaceRoutes.js:342 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/marketplace/creator/coupons/:id` | marketplaceRoutes.js:346 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/marketplace/creator/coupons/:id` | marketplaceRoutes.js:350 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/bundles` | marketplaceRoutes.js:355 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/bundles/:id` | marketplaceRoutes.js:364 | none | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/bundles/:id/checkout` | marketplaceRoutes.js:372 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/creator/bundles` | marketplaceRoutes.js:380 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/marketplace/creator/bundles` | marketplaceRoutes.js:384 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/marketplace/creator/bundles/:id` | marketplaceRoutes.js:388 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/marketplace/creator/bundles/:id` | marketplaceRoutes.js:392 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/settings/public` | marketplaceRoutes.js:397 | none | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/marketplace/my-purchases` | marketplaceRoutes.js:404 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/matchMadnessRoutes.js  —  mount: `/api`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/match-madness/pairs` | matchMadnessRoutes.js:9 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/match-madness/score` | matchMadnessRoutes.js:39 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/match-madness/leaderboard` | matchMadnessRoutes.js:83 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/mediaRoutes.js  —  mount: `/api/media`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/media/upload` | mediaRoutes.js:137 | auth | refs req.user.userId (heuristic) | manual | global |  |
| GET | `/api/media/list` | mediaRoutes.js:215 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| DELETE | `/api/media/:id` | mediaRoutes.js:248 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/media/:folder/:filename` | mediaRoutes.js:273 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| GET | `/api/media` | mediaRoutes.js:292 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/notificationRoutes.js  —  mount: `/api/admin/notifications`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/notifications` | notificationRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/notifications` | notificationRoutes.js:24 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/notifications/:id` | notificationRoutes.js:39 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/passwordResetRoutes.js  —  mount: `/api/auth`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/auth/forgot` | passwordResetRoutes.js:10 | none | none | manual | passwordResetLimiter | 500 leaks err.message |
| GET | `/api/auth/verify/:token` | passwordResetRoutes.js:41 | none | none | none | global | 500 leaks err.message |
| POST | `/api/auth/reset` | passwordResetRoutes.js:53 | none | none | manual | global | **no rate limiter; tokens stored plaintext; JWTs not revoked**; 500 leaks err.message |

## routes/paymentRoutes.js  —  mount: `/api/payments`  —  router.use: `router.use('/admin', auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/payments/checkout` | paymentRoutes.js:12 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/payments/my-orders` | paymentRoutes.js:23 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/payments/access/:courseId` | paymentRoutes.js:37 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/payments/admin/settings` | paymentRoutes.js:51 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | none | global | 500 leaks err.message |
| PUT | `/api/payments/admin/settings` | paymentRoutes.js:64 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | none | global | **P1A-6 teacher can change Stripe keys/URLs**; 500 leaks err.message |
| GET | `/api/payments/admin/revenue` | paymentRoutes.js:87 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | none | global | 500 leaks err.message |
| GET | `/api/payments/admin/orders` | paymentRoutes.js:95 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | none | global | 500 leaks err.message |
| POST | `/api/payments/admin/orders/:id/mark-paid` | paymentRoutes.js:120 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | manual | global | **P1A-6 teacher can mark orders paid**; 500 leaks err.message |
| POST | `/api/payments/admin/orders/:id/refund` | paymentRoutes.js:128 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin); refs req.user.userId (heuristic) | manual | global | **P1A-6 teacher can refund**; 500 leaks err.message |
| POST | `/api/payments/admin/grant-access` | paymentRoutes.js:137 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | manual | global | **P1A-6 teacher can grant course access**; 500 leaks err.message |
| POST | `/api/payments/admin/revoke-access` | paymentRoutes.js:152 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | manual | global | **P1A-6 teacher can revoke course access**; 500 leaks err.message |
| GET | `/api/payments/admin/access` | paymentRoutes.js:165 | auth | admin mw (admin,developer,teacher); admin mw (admin,developer,teacher) via router.use(/admin) | none | global | 500 leaks err.message |
| POST | `/api/payments/webhook/stripe` | paymentRoutes.js:192 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| POST | `/api/payments/webhook/connect` | paymentRoutes.js:230 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |

## routes/pointRoutes.js  —  mount: `/api/points`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/points/sync` | pointRoutes.js:6 | auth | none | none | global | **client-supplied points**; 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/points` | pointRoutes.js:7 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/points/total` | pointRoutes.js:8 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |

## routes/practiceRoutes.js  —  mount: `/api`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/practice/summary` | practiceRoutes.js:12 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/practice/mistakes` | practiceRoutes.js:51 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; touches correct_answer |
| POST | `/api/practice/mistakes` | practiceRoutes.js:92 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; touches correct_answer |
| POST | `/api/practice/mistakes/:id/correct` | practiceRoutes.js:129 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/guidebook/:unitId` | practiceRoutes.js:152 | auth | none | none | global | 500 leaks err.message |
| GET | `/api/legendary/:lessonId` | practiceRoutes.js:185 | auth | courseAccess (entitlement); refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/legendary/:lessonId/complete` | practiceRoutes.js:212 | auth | courseAccess (entitlement); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/profileRoutes.js  —  mount: `(UNMOUNTED)`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/profile/stats` | profileRoutes.js:12 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/profile/streak-calendar` | profileRoutes.js:125 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/profile/activity` | profileRoutes.js:177 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/pushRoutes.js  —  mount: `/api/learning`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/learning/push/register` | pushRoutes.js:9 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/learning/push/unregister` | pushRoutes.js:29 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/learning/push/status` | pushRoutes.js:41 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/questionBankRoutes.js  —  mount: `/api/admin/learning/questions`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/learning/questions` | questionBankRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message; SET ? (mass assign?); touches correct_answer |
| GET | `/api/admin/learning/questions/:id` | questionBankRoutes.js:30 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/questions` | questionBankRoutes.js:39 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; touches correct_answer |
| POST | `/api/admin/learning/questions/for-lesson` | questionBankRoutes.js:68 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; touches correct_answer |
| PUT | `/api/admin/learning/questions/:id` | questionBankRoutes.js:111 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |
| DELETE | `/api/admin/learning/questions/:id` | questionBankRoutes.js:133 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/questions/:id/attach` | questionBankRoutes.js:141 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message; touches correct_answer |

## routes/radioRoutes.js  —  mount: `/api`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/radio/episodes` | radioRoutes.js:12 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/radio/episodes/:id` | radioRoutes.js:56 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/radio/episodes/:id/progress` | radioRoutes.js:111 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/radio/episodes/:id/complete` | radioRoutes.js:135 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/rewardsRoutes.js  —  mount: `/api/rewards`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/rewards/config` | rewardsRoutes.js:9 | none | none | none | global | 500 leaks err.message |

## routes/roleplayRoutes.js  —  mount: `/api/practice`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/practice/roleplay/access` | roleplayRoutes.js:179 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/practice/roleplay/xp-tiers` | roleplayRoutes.js:207 | auth | none | none | global | 500 leaks err.message |
| GET | `/api/practice/roleplay/scenarios` | roleplayRoutes.js:229 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/practice/roleplay/scenarios/:id/start` | roleplayRoutes.js:272 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/practice/roleplay/sessions/:id` | roleplayRoutes.js:348 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/practice/roleplay/sessions/:id/message` | roleplayRoutes.js:390 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/practice/roleplay/sessions/:id/complete` | roleplayRoutes.js:461 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/settingRoutes.js  —  mount: `/api/settings`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/settings` | settingRoutes.js:9 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/settings` | settingRoutes.js:31 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| DELETE | `/api/settings/:key` | settingRoutes.js:59 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/settings/game` | settingRoutes.js:80 | none | none | none | global |  |
| PUT | `/api/settings/game` | settingRoutes.js:85 | auth | admin mw (admin,developer,teacher) | manual | global | **P1A-7 teacher can toggle enforce_paid_courses**; 500 leaks err.message |

## routes/sideQuestRoutes.js  —  mount: `/api`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/side-quests` | sideQuestRoutes.js:12 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/side-quests/:id/start` | sideQuestRoutes.js:57 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; touches correct_answer |
| POST | `/api/side-quests/:id/submit` | sideQuestRoutes.js:121 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/socialRoutes.js  —  mount: `/api/social`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/social/search` | socialRoutes.js:11 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/social/user/:id` | socialRoutes.js:68 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/social/requests` | socialRoutes.js:226 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/social/requests` | socialRoutes.js:338 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/social/requests/:id/accept` | socialRoutes.js:393 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/social/requests/:id/reject` | socialRoutes.js:458 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| DELETE | `/api/social/requests/:id` | socialRoutes.js:475 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/social/friends` | socialRoutes.js:492 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| DELETE | `/api/social/friends/:id` | socialRoutes.js:535 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/social/compare/:userId` | socialRoutes.js:563 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/social/feed` | socialRoutes.js:622 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/social/stats` | socialRoutes.js:684 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/speakingRoutes.js  —  mount: `(UNMOUNTED)`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/speaking/prompts` | speakingRoutes.js:10 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/speaking/prompts/:id` | speakingRoutes.js:52 | auth | none | none | global | 500 leaks err.message; UNMOUNTED/dead |
| POST | `/speaking/prompts/:id/submit` | speakingRoutes.js:78 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/speaking/prompts/:id/submissions` | speakingRoutes.js:112 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |
| GET | `/speaking/submissions` | speakingRoutes.js:138 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message; UNMOUNTED/dead |

## routes/staticRoutes.js  —  mount: `(UNMOUNTED)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/*` | staticRoutes.js:11 | none | none | manual | global | UNMOUNTED/dead |

## routes/storyRoutes.js  —  mount: `/api/admin/learning/stories`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/learning/stories/course/:courseId` | storyRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| GET | `/api/admin/learning/stories/:id` | storyRoutes.js:23 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/stories` | storyRoutes.js:36 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/learning/stories/:id` | storyRoutes.js:59 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/stories/:id` | storyRoutes.js:80 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/stories/:storyId/lines` | storyRoutes.js:88 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| PUT | `/api/admin/learning/stories/lines/:lineId` | storyRoutes.js:105 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/stories/lines/:lineId` | storyRoutes.js:125 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |

## routes/submissionRoutes.js  —  mount: `/api/submissions`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/submissions` | submissionRoutes.js:8 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/submissions/pending` | submissionRoutes.js:11 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| PUT | `/api/submissions/:id/approve` | submissionRoutes.js:12 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |
| PUT | `/api/submissions/:id/reject` | submissionRoutes.js:13 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (next(err)→errorHandler) |

## routes/taskRoutes.js  —  mount: `/api/tasks`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/tasks` | taskRoutes.js:7 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/tasks` | taskRoutes.js:21 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| PUT | `/api/tasks/:id` | taskRoutes.js:39 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| DELETE | `/api/tasks/:id` | taskRoutes.js:72 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/uploadRoutes.js  —  mount: `/api/admin/upload`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/admin/upload` | uploadRoutes.js:41 | auth | admin mw (admin,developer,teacher) | manual | global | **unanchored mime/ext regex; original ext kept (e.g. .html)** |

## routes/user2faRoutes.js  —  mount: `/api/2fa`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/2fa/status` | user2faRoutes.js:15 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/2fa/setup` | user2faRoutes.js:21 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/2fa/enable` | user2faRoutes.js:31 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/2fa/disable` | user2faRoutes.js:39 | auth | refs req.user.userId (heuristic) | manual | global | **P1A-5 disables 2FA with no code; pending2FA temp token accepted by auth**; 500 leaks err.message |

## routes/userGamificationRoutes.js  —  mount: `/api/gamification`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/gamification/summary` | userGamificationRoutes.js:23 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/gamification/quests` | userGamificationRoutes.js:65 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/gamification/gems/spend` | userGamificationRoutes.js:105 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/gamification/streak/freeze` | userGamificationRoutes.js:165 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| GET | `/api/gamification/wager/today` | userGamificationRoutes.js:200 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/gamification/wager/place` | userGamificationRoutes.js:245 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/gamification/streak/repair` | userGamificationRoutes.js:299 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/userNotificationRoutes.js  —  mount: `/api/notifications`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/notifications` | userNotificationRoutes.js:17 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/notifications/unread-count` | userNotificationRoutes.js:40 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/notifications/:id/read` | userNotificationRoutes.js:54 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/notifications/mark-all-read` | userNotificationRoutes.js:68 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| DELETE | `/api/notifications/:id` | userNotificationRoutes.js:82 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/userPrefsRoutes.js  —  mount: `/api/user`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/user/prefs` | userPrefsRoutes.js:9 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/user/prefs/daily-goal` | userPrefsRoutes.js:31 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/userRoutes.js  —  mount: `/api/users`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/users/register` | userRoutes.js:17 | none | none | none | authLimiter +recaptcha | 500 leaks err.message (next(err)→errorHandler) |
| POST | `/api/users/login` | userRoutes.js:18 | none | none | none | authLimiter +recaptcha | 500 leaks err.message (next(err)→errorHandler) |
| POST | `/api/users/login/verify-2fa` | userRoutes.js:19 | none | none | none | authLimiter | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/users/profile` | userRoutes.js:20 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/users/me` | userRoutes.js:23 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| PUT | `/api/users/me` | userRoutes.js:37 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/users/me/delete` | userRoutes.js:104 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| POST | `/api/users/me/cancel-delete` | userRoutes.js:156 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/users/me/deletion-status` | userRoutes.js:172 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/vocabReviewRoutes.js  —  mount: `/api/learning/review`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/learning/review/count` | vocabReviewRoutes.js:11 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/learning/review/due` | vocabReviewRoutes.js:22 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/learning/review/:vocabId` | vocabReviewRoutes.js:36 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |

## routes/vocabularyRoutes.js  —  mount: `/api/admin/learning/vocabulary`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/learning/vocabulary/course/:courseId` | vocabularyRoutes.js:10 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/vocabulary` | vocabularyRoutes.js:21 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| PUT | `/api/admin/learning/vocabulary/:id` | vocabularyRoutes.js:46 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |
| DELETE | `/api/admin/learning/vocabulary/:id` | vocabularyRoutes.js:68 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message |
| POST | `/api/admin/learning/vocabulary/bulk/:courseId` | vocabularyRoutes.js:76 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message |

## routes/widgetRoutes.js  —  mount: `/api/widgets`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/widgets` | widgetRoutes.js:7 | none | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/widgets/:id` | widgetRoutes.js:8 | none | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| POST | `/api/widgets/:id/install` | widgetRoutes.js:11 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| DELETE | `/api/widgets/:id/uninstall` | widgetRoutes.js:12 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |
| GET | `/api/widgets/user/installed` | widgetRoutes.js:13 | auth | none | none | global | 500 leaks err.message (next(err)→errorHandler) |

## routes/winRoutes.js  —  mount: `/api/wins`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/wins` | winRoutes.js:7 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| POST | `/api/wins` | winRoutes.js:21 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message |
| PUT | `/api/wins/:id` | winRoutes.js:40 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| DELETE | `/api/wins/:id` | winRoutes.js:53 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message |

## routes/admin/marketplaceAdminRoutes.js  —  mount: `/api/admin/marketplace`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/marketplace/pending` | admin/marketplaceAdminRoutes.js:11 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/books` | admin/marketplaceAdminRoutes.js:21 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/books/:id/verify` | admin/marketplaceAdminRoutes.js:34 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/books/:id/approve` | admin/marketplaceAdminRoutes.js:53 | auth | adminOnly (admin,developer); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/books/:id/reject` | admin/marketplaceAdminRoutes.js:95 | auth | adminOnly (admin,developer) | manual | global | 500 leaks err.message (via wrap/errorHandler); template SQL w/ req data? |
| GET | `/api/admin/marketplace/creators` | admin/marketplaceAdminRoutes.js:136 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/creators/:id/verify` | admin/marketplaceAdminRoutes.js:147 | auth | adminOnly (admin,developer); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/earnings` | admin/marketplaceAdminRoutes.js:154 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/payouts/mark-paid` | admin/marketplaceAdminRoutes.js:163 | auth | adminOnly (admin,developer); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/settings` | admin/marketplaceAdminRoutes.js:172 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/marketplace/settings` | admin/marketplaceAdminRoutes.js:177 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/featured` | admin/marketplaceAdminRoutes.js:194 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/books/:id/feature` | admin/marketplaceAdminRoutes.js:205 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/featured/reorder` | admin/marketplaceAdminRoutes.js:214 | auth | adminOnly (admin,developer) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/refunds` | admin/marketplaceAdminRoutes.js:224 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/orders/:orderId/refund` | admin/marketplaceAdminRoutes.js:240 | auth | adminOnly (admin,developer); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/reports/revenue` | admin/marketplaceAdminRoutes.js:291 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/reports/top-creators` | admin/marketplaceAdminRoutes.js:322 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/creators/:id/suspend` | admin/marketplaceAdminRoutes.js:343 | auth | adminOnly (admin,developer); inline role check; refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/creators/:id/unsuspend` | admin/marketplaceAdminRoutes.js:368 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/orders` | admin/marketplaceAdminRoutes.js:376 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/applications` | admin/marketplaceAdminRoutes.js:403 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/applications/:id` | admin/marketplaceAdminRoutes.js:419 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/applications/:id/approve` | admin/marketplaceAdminRoutes.js:432 | auth | adminOnly (admin,developer); inline role check; refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/applications/:id/reject` | admin/marketplaceAdminRoutes.js:495 | auth | adminOnly (admin,developer); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/applications/stats` | admin/marketplaceAdminRoutes.js:539 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/settings/storefront` | admin/marketplaceAdminRoutes.js:549 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/marketplace/settings/storefront` | admin/marketplaceAdminRoutes.js:554 | auth | adminOnly (admin,developer) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/admin/marketplaceLessonRoutes.js  —  mount: `/api/admin/marketplace`  —  router.use: `router.use(auth, creator)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/marketplace/books/:id/full` | admin/marketplaceLessonRoutes.js:12 | auth | creator (admin,developer,teacher); inline role check; refs req.user.userId (heuristic) | none | global | 500 leaks err.message |
| GET | `/api/admin/marketplace/books/:id/verify` | admin/marketplaceLessonRoutes.js:45 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/my-books` | admin/marketplaceLessonRoutes.js:64 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/books` | admin/marketplaceLessonRoutes.js:69 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/marketplace/books/:id` | admin/marketplaceLessonRoutes.js:75 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/books/:id/submit` | admin/marketplaceLessonRoutes.js:82 | auth | creator (admin,developer,teacher); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/books/:bookId/units` | admin/marketplaceLessonRoutes.js:103 | auth | creator (admin,developer,teacher) | none | global | **no ownership check (read)**; 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/units` | admin/marketplaceLessonRoutes.js:108 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/marketplace/units/:id` | admin/marketplaceLessonRoutes.js:117 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/marketplace/units/:id` | admin/marketplaceLessonRoutes.js:126 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/units/:unitId/lessons` | admin/marketplaceLessonRoutes.js:133 | auth | creator (admin,developer,teacher) | none | global | **no ownership check (read)**; 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/books/:bookId/lessons` | admin/marketplaceLessonRoutes.js:141 | auth | creator (admin,developer,teacher) | none | global | **no ownership check (read)**; 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/lessons/:id` | admin/marketplaceLessonRoutes.js:149 | auth | creator (admin,developer,teacher) | none | global | **P1A-9 IDOR: any teacher reads any creator's lesson (SELECT *)**; 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/lessons` | admin/marketplaceLessonRoutes.js:155 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/marketplace/lessons/:id` | admin/marketplaceLessonRoutes.js:165 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/lessons/:id/content` | admin/marketplaceLessonRoutes.js:180 | auth | creator (admin,developer,teacher) | none | global | **P1A-9 IDOR: any teacher reads any creator's lesson content**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/marketplace/lessons/:id/content` | admin/marketplaceLessonRoutes.js:203 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/marketplace/lessons/:id/path` | admin/marketplaceLessonRoutes.js:217 | auth | creator (admin,developer,teacher) | none | global | **no ownership check (read)**; 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/lessons/:id/schedule` | admin/marketplaceLessonRoutes.js:237 | auth | creator (admin,developer,teacher) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/lessons/:id/unpublish` | admin/marketplaceLessonRoutes.js:247 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/marketplace/lessons/:id/publish` | admin/marketplaceLessonRoutes.js:253 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/marketplace/lessons/:id` | admin/marketplaceLessonRoutes.js:259 | auth | creator (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/adventure/adventureAdminRoutes.js  —  mount: `/api/admin/adventure`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/adventure/locations` | adventure/adventureAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/locations/:id` | adventure/adventureAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/locations` | adventure/adventureAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/adventure/locations/:id` | adventure/adventureAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/adventure/locations/:id` | adventure/adventureAdminRoutes.js:22 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/locations/:id/hotspots` | adventure/adventureAdminRoutes.js:28 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/adventure/hotspots/:id` | adventure/adventureAdminRoutes.js:30 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/avatar-bases` | adventure/adventureAdminRoutes.js:37 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/avatar-bases/:id` | adventure/adventureAdminRoutes.js:38 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/avatar-bases` | adventure/adventureAdminRoutes.js:43 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/adventure/avatar-bases/:id` | adventure/adventureAdminRoutes.js:44 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/adventure/avatar-bases/:id` | adventure/adventureAdminRoutes.js:45 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/avatar-bases/:id/toggle-publish` | adventure/adventureAdminRoutes.js:49 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/avatar-bases/reorder` | adventure/adventureAdminRoutes.js:51 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/avatar-cosmetics` | adventure/adventureAdminRoutes.js:55 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/avatar-cosmetics/:id` | adventure/adventureAdminRoutes.js:56 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/avatar-cosmetics` | adventure/adventureAdminRoutes.js:61 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/adventure/avatar-cosmetics/:id` | adventure/adventureAdminRoutes.js:62 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/adventure/avatar-cosmetics/:id` | adventure/adventureAdminRoutes.js:63 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/avatar-cosmetics/:id/toggle-publish` | adventure/adventureAdminRoutes.js:67 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/avatar-cosmetics/reorder` | adventure/adventureAdminRoutes.js:69 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/quests` | adventure/adventureAdminRoutes.js:76 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/quests/:id` | adventure/adventureAdminRoutes.js:77 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/adventure/quests` | adventure/adventureAdminRoutes.js:82 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/adventure/quests/:id` | adventure/adventureAdminRoutes.js:84 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/adventure/quests/:id` | adventure/adventureAdminRoutes.js:86 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/overview` | adventure/adventureAdminRoutes.js:94 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/funnel` | adventure/adventureAdminRoutes.js:95 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/locations` | adventure/adventureAdminRoutes.js:96 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/quests` | adventure/adventureAdminRoutes.js:97 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/gems` | adventure/adventureAdminRoutes.js:98 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/daily` | adventure/adventureAdminRoutes.js:99 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/adventure/analytics/top-players` | adventure/adventureAdminRoutes.js:103 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/adventure/adventureUserRoutes.js  —  mount: `/api/adventure`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/adventure/books` | adventure/adventureUserRoutes.js:54 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/books/:bookId/gates` | adventure/adventureUserRoutes.js:62 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/world-tree` | adventure/adventureUserRoutes.js:69 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/locations` | adventure/adventureUserRoutes.js:78 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/locations/:id` | adventure/adventureUserRoutes.js:85 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/avatars/bases` | adventure/adventureUserRoutes.js:92 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/avatars/cosmetics` | adventure/adventureUserRoutes.js:93 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/avatars/me` | adventure/adventureUserRoutes.js:94 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/avatars/select` | adventure/adventureUserRoutes.js:96 | auth | none | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/adventure/avatars/equip` | adventure/adventureUserRoutes.js:102 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/avatars/buy` | adventure/adventureUserRoutes.js:104 | auth | none | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/progress` | adventure/adventureUserRoutes.js:111 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/progress/advance` | adventure/adventureUserRoutes.js:119 | auth | none | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/passport` | adventure/adventureUserRoutes.js:152 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/quests` | adventure/adventureUserRoutes.js:159 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/quests/:id/claim` | adventure/adventureUserRoutes.js:163 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/inventory` | adventure/adventureUserRoutes.js:168 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/books/:bookId/units` | adventure/adventureUserRoutes.js:175 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/finish-session` | adventure/adventureUserRoutes.js:181 | auth | none | none | global | **P1A-12 client-supplied xp/gems granted uncapped**; 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/gate/:lessonId` | adventure/adventureUserRoutes.js:192 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/questions` | adventure/adventureUserRoutes.js:200 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/adventure/hearts` | adventure/adventureUserRoutes.js:273 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/hearts/lose` | adventure/adventureUserRoutes.js:277 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/adventure/hearts/refill` | adventure/adventureUserRoutes.js:282 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/assessmentAdminRoutes.js  —  mount: `/api/admin/curriculum/assessments`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/curriculum/assessments` | school/assessmentAdminRoutes.js:13 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/assessments/:id` | school/assessmentAdminRoutes.js:19 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/assessments` | school/assessmentAdminRoutes.js:25 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/assessments/:id` | school/assessmentAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/assessments/:id` | school/assessmentAdminRoutes.js:27 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/assessments/:id/blueprints` | school/assessmentAdminRoutes.js:33 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/assessments/blueprints/:bpId` | school/assessmentAdminRoutes.js:35 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/assessments/blueprints/:bpId` | school/assessmentAdminRoutes.js:37 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/assessments/:id/preview-selection` | school/assessmentAdminRoutes.js:43 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/curriculumAdminRoutes.js  —  mount: `/api/admin/curriculum`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/curriculum/stages` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/grades` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/branches` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/subjects` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/terms` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/units` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/lessons` | school/curriculumAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/stages/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/grades/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/branches/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/subjects/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/terms/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/units/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/lessons/:id` | school/curriculumAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/stages` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/grades` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/branches` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/subjects` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/terms` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/units` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/lessons` | school/curriculumAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/stages/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/grades/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/branches/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/subjects/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/terms/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/units/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/lessons/:id` | school/curriculumAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | **P1A-11 body keys → SQL column identifiers (SQLi + mass assignment)**; 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/stages/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/grades/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/branches/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/subjects/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/terms/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/units/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/lessons/:id` | school/curriculumAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/lessons/:id/path` | school/curriculumAdminRoutes.js:41 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/lessons/:id/schedule` | school/curriculumAdminRoutes.js:48 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/lessons/publish-due` | school/curriculumAdminRoutes.js:55 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/lessons-list/by-status` | school/curriculumAdminRoutes.js:60 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/lessons/:id` | school/curriculumAdminRoutes.js:69 | auth | admin mw (admin,developer,teacher) | none | global | **SHADOWED by crud PUT /lessons/:id (dead)**; 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/lessons/:id/content` | school/curriculumAdminRoutes.js:75 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/lessons/:id/content` | school/curriculumAdminRoutes.js:81 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/lessons/:id/publish` | school/curriculumAdminRoutes.js:87 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/lessons/:id/unpublish` | school/curriculumAdminRoutes.js:92 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/grades/:gradeId/tree` | school/curriculumAdminRoutes.js:97 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/curriculumPublicRoutes.js  —  mount: `/api/school`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/school/grades` | school/curriculumPublicRoutes.js:17 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/grades/:gradeId/subjects` | school/curriculumPublicRoutes.js:21 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/grades/:gradeId/subjects/:subjectId/tree` | school/curriculumPublicRoutes.js:25 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/continue-lesson` | school/curriculumPublicRoutes.js:32 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/lessons/:lessonId` | school/curriculumPublicRoutes.js:125 | auth | inline role check; refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/school/lessons/:lessonId/blocks/:blockId/answer` | school/curriculumPublicRoutes.js:134 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/lessons/:lessonId/blocks/answered` | school/curriculumPublicRoutes.js:144 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/school/attempts` | school/curriculumPublicRoutes.js:150 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/me/mastery` | school/curriculumPublicRoutes.js:156 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/me/curriculum` | school/curriculumPublicRoutes.js:160 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/me/mistakes` | school/curriculumPublicRoutes.js:167 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler); touches correct_answer |
| GET | `/api/school/me/matching-pairs` | school/curriculumPublicRoutes.js:253 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/branches` | school/curriculumPublicRoutes.js:331 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/school/me/enroll` | school/curriculumPublicRoutes.js:337 | auth | refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/review/due` | school/curriculumPublicRoutes.js:345 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/review/count` | school/curriculumPublicRoutes.js:349 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/review/next-items/:skillId` | school/curriculumPublicRoutes.js:353 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/school/lessons/:lessonId/finish` | school/curriculumPublicRoutes.js:362 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/assessments` | school/curriculumPublicRoutes.js:648 | auth | none | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/school/assessments/:id/start` | school/curriculumPublicRoutes.js:655 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/assessment-attempts/:id` | school/curriculumPublicRoutes.js:659 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/school/assessment-attempts/:id/submit` | school/curriculumPublicRoutes.js:666 | auth | none | none | global | **P1A-8 IDOR: submit any attempt id; no user_id/submitted_at check**; 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/me/assessment-history` | school/curriculumPublicRoutes.js:676 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/school/skills/:skillId/detail` | school/curriculumPublicRoutes.js:681 | auth | refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/itemAdminRoutes.js  —  mount: `/api/admin/curriculum/items`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/curriculum/items` | school/itemAdminRoutes.js:16 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/items/:id` | school/itemAdminRoutes.js:25 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/items` | school/itemAdminRoutes.js:31 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/items/:id` | school/itemAdminRoutes.js:35 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/items/:id` | school/itemAdminRoutes.js:41 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/items/validate` | school/itemAdminRoutes.js:47 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/items/import/preview` | school/itemAdminRoutes.js:55 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/items/import/commit` | school/itemAdminRoutes.js:61 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/items/templates/list` | school/itemAdminRoutes.js:68 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/items/templates/:id` | school/itemAdminRoutes.js:72 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/items/templates/csv` | school/itemAdminRoutes.js:113 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/items/templates/csv/:name` | school/itemAdminRoutes.js:120 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/schoolAdminRoutes.js  —  mount: `/api/admin/schools`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/schools/schools` | school/schoolAdminRoutes.js:14 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/schools/schools/:id` | school/schoolAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/schools/schools` | school/schoolAdminRoutes.js:20 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/schools/schools/:id` | school/schoolAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/schools/schools/:id` | school/schoolAdminRoutes.js:22 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/schools/schools/:id/analytics` | school/schoolAdminRoutes.js:26 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/schools/classes` | school/schoolAdminRoutes.js:29 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/schools/classes/:id` | school/schoolAdminRoutes.js:30 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/schools/classes` | school/schoolAdminRoutes.js:35 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/schools/classes/:id` | school/schoolAdminRoutes.js:36 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/schools/classes/:id` | school/schoolAdminRoutes.js:37 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/schools/classes/:id/progress` | school/schoolAdminRoutes.js:41 | auth | admin mw (admin,developer,teacher) | none | global | **teacher can view any class (bypasses /teacher ownership check)**; 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/schools/classes/:id/enroll` | school/schoolAdminRoutes.js:44 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/schools/enrollments/:id` | school/schoolAdminRoutes.js:49 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/skillAdminRoutes.js  —  mount: `/api/admin/curriculum/skills`  —  router.use: `router.use(auth, admin)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| POST | `/api/admin/curriculum/skills/import/preview` | school/skillAdminRoutes.js:15 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/skills/import/commit` | school/skillAdminRoutes.js:21 | auth | admin mw (admin,developer,teacher); refs req.user.userId (heuristic) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/skills` | school/skillAdminRoutes.js:28 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/skills/:id` | school/skillAdminRoutes.js:36 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/skills` | school/skillAdminRoutes.js:42 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| PUT | `/api/admin/curriculum/skills/:id` | school/skillAdminRoutes.js:46 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/skills/:id` | school/skillAdminRoutes.js:52 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/skills/:id/prerequisites` | school/skillAdminRoutes.js:58 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/skills/:id/prerequisites` | school/skillAdminRoutes.js:62 | auth | admin mw (admin,developer,teacher) | manual | global | 500 leaks err.message (via wrap/errorHandler) |
| DELETE | `/api/admin/curriculum/skills/:id/prerequisites/:edgeId` | school/skillAdminRoutes.js:74 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/skills/:id/prerequisite-tree` | school/skillAdminRoutes.js:80 | auth | admin mw (admin,developer,teacher) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/teacherRoutes.js  —  mount: `/api/teacher`  —  router.use: `router.use(auth) router.use(teacherOnly)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/teacher/classes` | school/teacherRoutes.js:27 | auth | teacherOnly (teacher,admin,developer via DB); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/teacher/classes/:id` | school/teacherRoutes.js:31 | auth | teacherOnly (teacher,admin,developer via DB); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |

## routes/school/workflowRoutes.js  —  mount: `/api/admin/curriculum/workflow`  —  router.use: `router.use(auth)`

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/api/admin/curriculum/workflow/dashboard` | school/workflowRoutes.js:11 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['author','reviewer','publisher']) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/workflow/pending` | school/workflowRoutes.js:12 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['reviewer','publisher']) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| GET | `/api/admin/curriculum/workflow/history/:type/:id` | school/workflowRoutes.js:13 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['author','reviewer','publisher']) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/workflow/:type/:id/submit` | school/workflowRoutes.js:15 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['author']); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/workflow/:type/:id/approve` | school/workflowRoutes.js:16 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['reviewer']); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/workflow/:type/:id/reject` | school/workflowRoutes.js:17 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['reviewer']); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/workflow/:type/:id/publish` | school/workflowRoutes.js:18 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['publisher']); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
| POST | `/api/admin/curriculum/workflow/:type/:id/archive` | school/workflowRoutes.js:19 | auth | admin mw (inherited from /admin/curriculum router); contentRole (['publisher']); refs req.user.userId (heuristic) | none | global | 500 leaks err.message (via wrap/errorHandler) |
## App-level (server.js)

| Method | Full path | Line | Auth | Role check | Validation | Rate limit | Notes |
|---|---|---|---|---|---|---|---|
| GET | `/health` | server.js:57 | none | none | none | none | |
| USE (static) | `/api/uploads/*` | server.js:43 | none | none | n/a | global | Serves every uploaded file publicly |
| USE (static) | `/docs/*` | server.js:40 | none | none | n/a | none | Serves the repo `docs/` folder publicly. Check its contents for internal material. |

## Agent Office (`routes/agentOfficeRoutes.js`)
| Method | Path | Auth | Body / query → response |
|---|---|---|---|
| POST | `/api/internal/agent-office/events` | header `x-office-token` = `OFFICE_INGEST_TOKEN` (write-only), 600/min | `{agent, kind, tool?, target?, repo?, branch?, pr_number?}` or an array (≤50) → `202 {saved}`. `kind` ∈ session_start, session_end, pre_tool, post_tool, notification, stop, subagent_start, subagent_stop, blocked, pr_opened, pr_merged, pr_closed, issue_opened, issue_closed. `target` is reduced to a base name |
| POST | `/api/internal/agent-office/health` | same token | `[{feature:"F6", red, orange, yellow}]` → `{ok:true}` |
| POST | `/api/internal/agent-office/github` | `x-hub-signature-256` (HMAC with `OFFICE_GITHUB_SECRET`) | GitHub `pull_request` / `issues` webhook; items labelled `area:F#` become events → `202 {saved}` |
| GET | `/api/admin/agent-office/state` | admin/developer | → `{agents:[{agent, title, emoji, room, color, repo, feature, state, last_event, today:{events, shipped, prs}, health}], generated_at}`. `state` ∈ offline, idle, reading, typing, running, waiting, blocked, helper, review, shipped |
| GET | `/api/admin/agent-office/events?agent=&since=&limit=` | admin/developer | → `{events:[…]}` (oldest first; default the last 24 h, max 2000) |

Socket.IO: admins/developers auto-join room `admin:agent-office`; event `agent-office:event` carries each saved event.

### Agent Office control (admin only)

`/api/admin/agent-office/…` (auth + adminOnly). Added in `2026-09-30-agent-office-registry.sql`.

| Method | Path | What |
|---|---|---|
| GET | `/registry` | All 63 agents: tier, class, room, repos, GitHub login, setup steps, paused, notes |
| PATCH | `/registry/:agent` | Body any of `github_login`, `setup` (account, invited, connector, identity, prompted, scheduled, verified), `paused`, `notes` |
| GET | `/tasks?agent=&status=` | Task board (latest 300) |
| POST | `/tasks` | `{agent, repo, title, body?, size: 1\|2\|3\|5\|8}` → 201 |
| PATCH | `/tasks/:id` | `{status: draft\|issue_created\|done\|cancelled, issue_url?}` (issue_url must be a github.com/alibilal121 link) |
| GET / PUT | `/settings`, `/settings/freeze` | Freeze note shown in the Office (`{value: bool}`). The real stop is the GitHub `freeze` label |

`GET /state` now includes `budget: {tasks_used, tasks_cap: 5, points_cap}` per agent. The GitHub webhook also records `review_posted`, `comment_posted` and `issue_labeled` for accounts registered in `github_login`.
