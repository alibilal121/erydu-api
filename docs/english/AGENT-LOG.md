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


## 2026-09-30 — Round 2 owner-feedback revision

- **Agent:** english-content-lead
- **What I did:** Read Round 1 owner feedback from `docs/english/OWNER-FEEDBACK.md` and revised `docs/english/CURRICULUM-A1.md` as a docs-only deliverable. The owner feedback was followed point-by-point; no lessons, seed scripts, code, migrations, database changes, or live changes were made.
- **Point 1 — numbers:** A1 now places number coverage early in Unit 1, including 1–20 and 15–100 before later time/price uses.
- **Point 2 — articles/plurals:** Unit 2 introduces a/an and regular plurals through family/people situations, before later uses.
- **Point 3 — one new per word:** The revised curriculum has **90 lessons: 80 teaching + 10 review/final**, with **560 distinct new vocabulary items**. Each item is introduced exactly once in the curriculum map.
- **Point 4 — real recycling:** Added a per-word recycling table. **Words with fewer than 3 later reappearances: 0 by curriculum design.** Each word has three later lesson/activity locations with an exercise type.
- **Point 5 — A1 vocabulary:** Removed the previously flagged advanced/professional targets from the planned curriculum scope and kept the list controlled for everyday A1 use.
- **Point 6 — grammar order:** Revised the plan to introduce be, a/an and plurals, have/has, possessives, this/that, there is/are, present simple, negatives, do/does questions, can/can't, then present continuous in that progression.
- **Point 7 — review exercises:** Every review lesson now has a concrete count/type mix; the final challenge has its own concrete mix and remains completion-only.
- **Point 8 — stories/roleplay:** Added dedicated Stories and Roleplay tables with titles, units/lessons, plans/roles, new-word limits, question types, and goal sentences.
- **Counts:** A1 lessons **90**; teaching lessons **80**; review/final lessons **10**; distinct new words **560**; words with fewer than 3 later reappearances **0**. Live English course counts remain the previously verified **units: 0; lessons: 0; exercises: 0** from the read-only API check. Vocabulary endpoint previously returned HTTP 401, so live vocabulary count is **not verified**.
- **Not run:** Authenticated vocabulary GET **not run**; HSK1 test review **not run**; backend tests **not run**; Flutter analyze/tests **not run**; web/admin builds **not run**; English content import/database write **not run**; live changes **not run**.
- **Git note:** The requested local `git fetch origin && git checkout ... && git merge origin/docs/english-upgrade-plan` could not be run because the expected local `erydu-api` checkout was not present at the attempted path on the connected Mac. The Round 1 feedback file was therefore read from the authoritative GitHub base branch, and the revision was committed directly to the existing agent branch through GitHub. No main branch or pull request was touched.
- **Next step:** Commit/push this docs-only revision and stop. Wait for the owner to write exactly **approved: CURRICULUM-A1** before any lessons, seeds, code, or other implementation work.
