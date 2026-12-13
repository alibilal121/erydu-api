# Validation — 2026-10-08 Baghdad

- Original kit gates: ALL GATES PASS.
- Platform lesson audit: PASS, 0 warnings, 31 blocks and 12 interactive types.
- Actual server `validateLessonContent`: 0 errors before publication.
- API main `0a044d1e5f6a01ddb55d89b592ae3058ffda5f0b`: npm test -- --runInBand --forceExit in an isolated archive: 81 suites, 487 tests passed. Reused installed dependencies; dirty server checkout left untouched.
- React preview build: PASS. Server required `GOMAXPROCS=1 UV_THREADPOOL_SIZE=1 node --v8-pool-size=1 node_modules/vite/bin/vite.js build`; initial unrestricted thread attempts failed.
- Actual student renderer isolated preview: all 6 quiz answers, 4 true/false answers and all 12 pairs in 3 matching blocks displayed success. Local callbacks only; no learner scores submitted.
- Fill blanks 3/3; type answer 1/1; writing completion/model answer; timed speed quiz 5-answer streak verified. Writing does not assess science.
- Desktop 1280px and mobile viewport 390×844: no document horizontal overflow. Real image displayed; video pause verified all 6 scenes at paused state with 50s duration. A pause during the fade may retain a faint transition, as in the original kit.
- All 3 public image URLs HTTP200 image/jpeg; originals preserved, pinned hashes. Publication readback exact; repeat publication exits alreadyPublished without changing timestamps.
- Remaining activity completion paths, physical phones, school-qa and teacher checks: not run. Existing English renderer labels/A–D remain as in the deployed frontend; Arabic source content passed the kit language gate.

React preview: https://erydu.com/school-preview/epidermis-20261008/
