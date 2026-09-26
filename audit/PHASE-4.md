# Phase 4: Admin (daybook-admin + admin API)

Method: static checks. Server-side role enforcement was already fixed and tested live in Phase 1 (erydu-api PRs #13 and #14). Budget rules apply: CRUD on content screens was not run, because the content tables exist only in production (#9).

## Results
| Check | Result |
|---|---|
| Server-side role enforcement | fixed in Phase 1: teachers are denied by default and limited to granted features; role changes, impersonation and backup locked down (#14); admin 2FA bypasses closed (#13). All verified live |
| Admin data leaks | backup no longer exports password_hash (#14); AI/integration keys are admin-only (#14) |
| Delete confirmations | **all 26 files with API deletes ask for confirmation.** The 4 files that looked unconfirmed contain only Set/URLSearchParams `.delete` |
| Session handling | a 401 logs the admin out (api/client.js). Tokens last 7 days; revocation and "log out everywhere" were added in #13. Admins with 2FA re-verify every 12 hours |
| Studio exercise types | **mismatch** (P4-1, fixed) |
| CRUD for every content type, clip library, vocab counts | **not deeply tested** (needs the production schema; clip library is on the unmerged feat/hear-it branch, where its own tests passed) |

## Findings
| ID | file:line | problem | sev | fix | status |
|---|---|---|---|---|---|
| P4-1 | admin studio/canvas/exerciseTypes.js vs web Lesson.jsx, app exercise_screen.dart | Studio saves 'match'/'speaking'; learners' renderers only know 'matching'/'speak' | 🟠 | normalise types on load | daybook-web#4, daybook-app#13 (issue daybook-admin#2) |
| P4-2 | erydu-api admin routers (22 of 23) | Only impersonation is audit-logged; role changes, settings, keys, deletes are not | 🟡 | one `admin_audit` middleware logging method/path/user/target for non-GET /admin requests | recommendation, not fixed |
| P4-3 | daybook-admin src (11 files) | Leftover .bak files/folders in src/ | 🟡 | delete them | not fixed |
| P4-4 | daybook-admin | No idle timeout; token in localStorage for 7 days | 🟡 | shorter admin token, or an idle logout | not fixed |
