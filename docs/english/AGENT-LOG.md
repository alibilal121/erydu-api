# English Content Lead Agent Log

## 2026-09-30 — Curriculum A1 planning pass

- **Agent:** english-content-lead
- **What I did:** Read the English upgrade plan, including prerequisites P1-P8, and read AGENTS.md in all four repos. Read `scripts/seed-hsk1.js` as the content/validation pattern. Created the required agent branch `agent/english-content-lead/curriculum-a1` from `docs/english-upgrade-plan`. Wrote `docs/english/CURRICULUM-A1.md` as the first curriculum deliverable.
- **English course state:** GET `/api/learning/courses` verified `English Essentials` exists and is published. GET `/api/learning/courses/english-essentials/units` returned `[]`, so **units: 0; lessons: 0; exercises: 0** based on the empty unit result. Source: live read-only API GETs on 2026-09-30.
- **Vocabulary:** The attempted read-only GET `/api/learning/courses/english-essentials/vocabulary` returned HTTP 401. **Vocabulary count: not run / not verified.** No authenticated read was attempted.
- **Tests:** HSK1 test files could not be retrieved from the private GitHub repo with the available unauthenticated GitHub API route. **HSK1 test review: not run.** No tests were executed.
- **Working tree:** The Flutter repo was inspected read-only only; it contains pre-existing uncommitted changes unrelated to this curriculum task. No Flutter files were modified.
- **Curriculum decisions:** A1 uses the 10 required units, 8 lessons per unit (80 lessons total), controlled vocabulary, deliberate three-stage recycling, progressive speaking difficulty, and only the seven currently supported exercise types. A2 is listed as units only. Owner questions are included in the curriculum document.
- **No English lessons, seed scripts, migrations, database writes, live changes, or app code were created.**

### Decisions needed from owner
1. Approve or revise the A1 curriculum in `docs/english/CURRICULUM-A1.md`.
2. Confirm the owner decisions listed at the end of that document, especially P7 exercise ordering and the named fluent English reviewer.
3. Approve the next gate only by writing exactly: **approved: CURRICULUM-A1**.

### Not run
- Authenticated vocabulary count: **not run**.
- HSK1 test review: **not run**.
- Backend tests: **not run**.
- Flutter analyze/tests: **not run**.
- Web/admin builds: **not run**.
- Any English content import or database write: **not run**.

### Next step proposed
Stop and wait for the owner. Do not create English lesson content or code until the owner explicitly writes **approved: CURRICULUM-A1**.
