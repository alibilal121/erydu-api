# Language localization deployment — 2026-10-03

Owner requested existing-course updates, missing course production, deployment and GitHub push. Release log #193.

## Actually deployed
API fe5e3213e37ce6498279f6fd90b3e9ef50603013 -> 615ddc2627001a6c59d57922cc92164c361d1313, PR #194. ENG-01 and ENG-02 integrated on current main; earlier Studio fixes preserved. Arabic exercise/vocabulary/guidebook support and target-title storage/readers deployed.
Web dcd46a69a413dc0d75606607bca0b015a81386a5 -> 8f316f285fe02e3db3ec3801a3662ef6399cf4f2, daybook-web#22. ENG-01/02/12 applied to existing server source to retain its audio/lesson fixes; interface title/guidebook selection, target subtitles, language reload and RTL counters deployed.
Nullable title-target/Arabic-support migrations and Spanish12-unit/48-lesson title conversion applied twice. Spanish course English base is Spanish A1 — Beginner; target is Español A1 — Acceso; Arabic heading retained. Course-title migration changed1 row first run,0 second. Rollbacks committed.
No exercise/vocabulary/guidebook content writes, new course inserts or course publication. No user/progress changes. No merges. Admin/Flutter not deployed.

## Backup / rollback
Backup /path/to/local/workspace/backups/language-release-20261003T130948: nonempty full database and six language-table dumps; tracked API source archive; previous API/web commits and branch names; previous web top-level files. No .env or keys copied; database dumps stayed on server and were not printed or committed.
Rollback SQL accompanies migrations; added nullable columns remain. Runtime rollback uses previous API commit/dependencies/restart and previous web files/build. Full DB restore must not overwrite newer user data. Old assets retained; backup/live .htaccess compared equal. No DNS/domains changed.

## Actually checked
API npm ci --ignore-scripts, six runtime syntax checks, Node22 direct Jest23 suites/192 tests passed. Node26 npm test aborted; direct alternate-runtime tests passed. Web install passed; reduced-thread GOMAXPROCS=2 Node22 direct Vite build passed after initial host process/thread-limit failure.
Public API with x-lang en and ar: Spanish course, all12 units and48 lessons returned200 with interface and target titles. Exact English/target course headings checked. Learner URL200/new index-CpwZfXoW.js served; asset200.
Read-only live DB counts: ES12/48/504, EN10/90/1711, ZH11/44/713, AR/TR0/0/0. Vocabulary ES144/EN604/ZH150, all0 Arabic translations. Only Spanish has guidebooks12, all0 Arabic grammar; English/Chinese0.
First SQL aggregate comparison incorrectly rejected decimal strings; normalized read-only recheck passed. One initial HTTP call during restart did not parse JSON; subsequent course/unit/lesson calls passed. No data loss or persistent failure observed.

## Not verified / not run
Signed-in course/guidebook walkthrough NOT VERIFIED: temporary browser initially showed login, then redirected to welcome/onboarding; no credentials or learner preferences changed. Mobile layout NOT VERIFIED. Flutter analyze/test/build NOT RUN. Native language/Arabic review, audio playback/provenance and learner testing NOT VERIFIED.

## Remaining production
PR #196 is six beginner syllabi only:72 unit outlines/288 lesson outlines, zero authored exercises/vocabulary/guidebooks/audio. No completed-course claim or database load. Independent G3 syllabus approval is required before VOC/GB/U production. Plan arithmetic needs resolution: lesson-role caps permit204 new words/level (187 with final unit review), versus290–360 required core items. No filler added.
Spanish repair/metadata/Arabic content #172/#173/#174 remain drafts, unmerged/unapplied. English/Chinese #177/#178 remain mapping reports. New-course audio provider/budget and named fluent reviewers are owner decisions requested in chat. ENG-13/script readiness, remaining engineering, G2/G3/G4/G5, learner testing and further levels remain unfinished.

Localization engineering deployment is complete for this release; the full nine-language course-production task is NOT complete.
