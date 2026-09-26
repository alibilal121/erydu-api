# Platform Refactor — Handoff Summary

Covers `docs/platform-refactor-hsk1-nav-plan.md` (branch `plan/platform-refactor-hsk1-nav`). Nothing is merged, and no production data or schema was changed.

## Branches

| Repo | Branch | Base | Contents |
|---|---|---|---|
| erydu-api | `docs/platform-refactor-audits` | main | WS1 audit, WS2 plan + report, WS3 proposal, this summary |
| erydu-api | `fix/paid-course-entitlement` | main | Server-side paid-course check behind `enforce_paid_courses` (default **off**) + tests |
| erydu-api | `feat/hsk1-pilot` | main | SRS scheduler, migration 012, review API, HSK1 seed, i18n keys script, tests |
| daybook-web | `feat/hsk1-pilot` | main | Matching + speaking exercises, mistake tracking, word review |
| daybook-web | `feat/nav-cleanup` | **feat/hsk1-pilot** | New nav, Review hub, fullscreen lesson fix. **Merge hsk1-pilot first.** |
| daybook-app | `feat/hsk1-pilot` | main | Speaking exercise, audio playback, mistake tracking, word review |
| daybook-app | `feat/nav-cleanup` | **feat/hsk1-pilot** | New nav, Review hub. **Merge hsk1-pilot first.** |

WS1 (economy unification) is audit + proposal only (`docs/ws1-economy-audit.md`), per the brief. Its product decisions (§5 there) are still open, except the paid-course enforcement, which you approved and which is built.

## Verification done
- **erydu-api:** 20 Jest tests pass across the two code branches (7 for the entitlement gate on `fix/paid-course-entitlement`; 13 for SRS maths, the review service and the HSK1 data/mapping on `feat/hsk1-pilot`). Changed modules load. The HSK1 seed validates offline (`--print`).
- **daybook-web:** `vite build` passes. Browser smoke tests with a mocked API covered:
  - matching completes and Continue enables
  - speaking falls back to skip without XP or a lost heart
  - wrong answers post to `/practice/mistakes`
  - the Review hub and all three redirects work
  - the phone lesson footer is reachable (it was covered on `main`)
- **daybook-app:** `flutter analyze` shows no new issues (Flutter 3.44.9, the lockfile's SDK). `flutter test` gives the same 7 failures as `main`, plus 3 new passing tests.
- **Not done:**
  - Live-data checks (network policy blocks `realtime.erydu.com`).
  - A real MySQL run of migration 012 and the seeds.
  - Running the Flutter UI on a device.

## Waiting on your sign-off (production)
1. **Migration** `erydu-api/migrations/012_vocab_review_schedules.sql`. This is additive: one new table and one `xp_rules` row.
2. **HSK1 restructure:** `node scripts/seed-hsk1.js` (dry run). Review the printed rows (deleted old lessons, learners whose progress gets remapped), then run it with `--apply`.
3. **Translations:** `node scripts/add-i18n-platform-refactor.js`, then `--apply`. Both apps show English fallbacks until this runs.
4. **Paid-course enforcement:** run the read-only query in `docs/ws1-economy-audit.md` §6, decide on grandfathering, then set the `enforce_paid_courses` game setting to 1. The web app doesn't yet show a purchase prompt on a `COURSE_NOT_PURCHASED` 403; that's needed before switching it on.

## Suggested merge order
1. erydu-api `fix/paid-course-entitlement` (inert until the flag is on)
2. erydu-api `feat/hsk1-pilot` + migration 012
3. web/app `feat/hsk1-pilot`
4. HSK1 seed (after the dry-run review)
5. web/app `feat/nav-cleanup` + translations script
