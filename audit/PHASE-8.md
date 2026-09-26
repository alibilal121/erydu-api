# Phase 8: Go / No-Go

## Recommendation: **NO-GO today → GO once the "must do" list is done.**
The code side is ready: every 🔴 and 🟠 finding has a PR, and all 25 PRs merge and build together. What blocks launch today is operational:
1. **The leaked production DB password isn't rotated yet.** It is in git history (Phase 0).
2. **Until the PRs are merged and deployed, production still has:**
   - the 2FA bypass
   - teacher → admin escalation
   - HTML/SVG upload holes
   - the ledger overwrite
3. **After deploying, check whether anyone used those holes:** privileged-account review, impersonation log, `/media` scan.

When those are done, plus the device smoke test and the signing key → **GO**.

## Scorecard
| Area | 🔴 | 🟠 | Status |
|---|---|---|---|
| Phase 0 inventory | 2 | 4 | PRs erydu-api#4, app#4/#5/#6; password rotation = human |
| Phase 1 backend | 5 | 15 | fixed in erydu-api #13–#20, #22 (+ 3 client PRs); P1-18 timezone open (needs server info) |
| Phase 2 Flutter | 0 | 2 | app #10, #11 (secure storage = follow-up) |
| Phase 3 web | 0 | 1 | web #3 |
| Phase 4 admin | 0 | 1 | web #4, app #13 |
| Phase 5 system | 0 | 4 | found on the real schema, all fixed |
| Phase 6 design | — | — | tokens applied (web #5, admin #3) |
| Phase 7 docs | — | — | erydu-api #23 |

## Known open items (accepted for launch, or follow-ups)
| Item | Sev | Note |
|---|---|---|
| P1-18 DB/Node timezone | 🟠 | waits for the server timezone output; a fix after launch is OK if the server is UTC or west of UTC |
| Answers visible to signed-in users (client-side grading) | 🟠 | design change: server-side check endpoint |
| Token in SharedPreferences (app) | 🟠 | backup exposure fixed; secure storage is a follow-up |
| 🟡 list (~25): error messages leak, no audit log, /health ignores DB, no 404 page, zoom disabled, .bak files, etc. | 🟡 | in PHASE-1..5; fix on request |
| Not tested here (ENV LIMIT) | — | devices, Stripe payments, push, Google/Apple sign-in, Hear it playback → HUMAN_CHECKLIST |
