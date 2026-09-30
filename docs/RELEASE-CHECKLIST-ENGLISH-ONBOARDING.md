# Release checklist: English A1, grading fix, onboarding

For the owner. Nothing here has been run on the live server. Every step that changes the live server or database needs the owner's exact "go" (AGENTS.md rule 3) and a backup first. "Not run" means it was not run.

## 1. What is ready (all on branches, no pull requests opened)

| Repo | Branch | What it does |
|---|---|---|
| erydu-api | `fix/answer-grading` | Answer checker ignores case, spacing, quote style; word order ignores spaces; admin exercise writers refuse invalid types. **Required before English or any word-order in a spaced language works.** |
| erydu-api | `feat/english-a1-content` | English A1 course (10 units, 90 lessons, 604 words, ~1,700 exercises), validator, tests, `scripts/seed-english-a1.js` (dry run by default). Contains `fix/answer-grading` as its first commit. |
| erydu-api | `feat/app-i18n-missing-keys` | English + Arabic texts for 35 keys the mobile app showed as raw keys. Script only, dry run by default. |
| erydu-api | `fix/progress-json-columns` | Real fix for lost lesson progress (live server has a hand-applied hotfix of the same change). |
| erydu-api | `fix/hsk1-exercise-types`, `fix/exercise-order-stable`, `feat/hsk1-real-audio`, `feat/lesson-ui-i18n` | HSK1 seed fixes, stable question order, audio pipeline, lesson-screen Arabic texts. |
| daybook-web | `fix/lesson-audio-fallback` | Includes `4739266` (word order sent the tiles as objects, so **every word-order answer was wrong on the web, all languages**), audio fallback, matching, Next lesson, RTL tiles, Arabic texts, space-aware word order. |
| daybook-app | `fix/word-order-spaces` | Word order joins with spaces when the answer has spaces. `flutter analyze/test` not run. |
| daybook-app | `feat/onboarding-welcome` | New-user flow: app language, tour, purpose, school grade, language to learn, level, daily goal. `flutter analyze/test` not run. |

## 2. Order

1. Merge `fix/answer-grading` (API). 2. Merge `feat/english-a1-content` (API; the grading commit is already in main by then). 3. Merge the daybook-web branch. 4. Merge the daybook-app branches, build and test on the Mac. 5. Other API branches in any order (see section 5).

## 3. API deploy (owner, on the server; `~/apps/erydu-api`)

```bash
mkdir -p ~/db-backups && mysqldump -u DBUSER -p DBNAME > ~/db-backups/pre-english-$(date +%F-%H%M).sql
ls -lh ~/db-backups/pre-english-*.sql            # must be more than a few KB
cd ~/apps/erydu-api && git status -sb            # edits you did not make? STOP and ask
```
**If `git status` shows the hand edits** (`routes/learningRoutes.js`, `routes/courseTreeRoutes.js`, `routes/enrollRoutes.js`, `utils/jsonColumn.js` from the progress hotfix), these are replaced by the merged `fix/progress-json-columns`. Merge that PR first, then: `git checkout -- routes/learningRoutes.js routes/courseTreeRoutes.js routes/enrollRoutes.js && rm utils/jsonColumn.js`. Do not lose the other hand edits (`routes/index.js`, `mediaRoutes.js`, `uploadRoutes.js`, untracked `adminClipPipelineRoutes.js`): save them to a branch first (AGENTS.md section 4).
```bash
git checkout main && git pull --ff-only origin main && npm ci
touch tmp/restart.txt        # restart the app (cPanel: Setup Node.js App -> Restart)
curl -s https://realtime.erydu.com/api/health
```
The English content needs **no migration**.

## 4. Load the English course (owner says "go, load English A1")

```bash
cd ~/apps/erydu-api
node scripts/seed-english-a1.js            # DRY RUN: read the numbers first
# expect: vocabulary 604, units 10, lessons 90, exercises ~1711, "course currently has 0 unit(s)"
node scripts/seed-english-a1.js --apply    # only after the dry run looks right and the backup exists
```
It only writes rows whose id starts with `eng-a1-`. Running it again gives the same result. **Rollback:** the `mysqldump` above, or delete rows `WHERE id LIKE 'eng-a1-%'` in `exercises`, `lessons`, `units`, `vocabulary` (in that order).

Texts for the mobile app (optional, after a native speaker reads them): `node scripts/add-i18n-app-missing.js` (dry run), then `--apply`.

## 5. Web and app

- **Web** (`~/daybook-web`): `npm ci --ignore-scripts && GOMAXPROCS=1 UV_THREADPOOL_SIZE=2 node node_modules/vite/bin/vite.js build`, copy the top-level files of `~/public_html` to a backup folder, then `cp -a dist/. ~/public_html/` (keeps `.htaccess` and old assets).
- **App**: on the Mac `flutter pub get && flutter analyze && flutter test`, then run on a device. Try a **new account** in English and in Arabic through the whole onboarding.

## 6. Checks after deploy

1. Health: `curl -s https://realtime.erydu.com/api/health`.
2. As a test learner open English Essentials, play lesson 1.1 to the end, then "Next lesson".
3. In a word-order question, build the sentence correctly: it must be accepted (also for HSK1).
4. Finish a lesson twice: the second finish gives 0 XP (progress is kept).
5. Arabic UI: the lesson buttons show Arabic (needs `feat/lesson-ui-i18n` rows).

## 7. Known limits

- English audio uses the browser voice on the web; the Flutter app has no fallback yet; recorded audio is a separate step.
- English meanings are Arabic only. A native English speaker and an Arabic speaker should read the content once.
- The app shows the raw key for any missing translation; the 35 known ones are covered by `add-i18n-app-missing.js`.
- Local test only so far: all 90 English lessons were played through the real web app against the real API code and a copy of the schema, never against production.

## 8. What was actually deployed on 2026-09-30 (record for the owner)

The live API in `~/apps/erydu-api` is on `main`, 16 commits behind GitHub, with these local changes. **Before the next `git pull`, save or revert them** (see section 3).

| Change on the server | Why | Comes from |
|---|---|---|
| new file `services/answerGrader.js` | tolerant answer checking (case, spaces, quotes; word order ignores spaces) | `fix/answer-grading` |
| `routes/learningRoutes.js`: 1 `require` + the line `const isCorrect = isCorrectAnswer(exercise, answer)` (plus the earlier progress hotfix) | use the grader | `fix/answer-grading`, `fix/progress-json-columns` |
| `routes/index.js`: one line `router.use('/learning', require('./radioRoutes'))` after the learning-aliases line | the app calls `/learning/radio/episodes/:id`; it was a 404 | `fix/radio-episode-route` |
| earlier hand edits (`mediaRoutes.js`, `uploadRoutes.js`, untracked `adminClipPipelineRoutes.js`) | not made by these changes | unknown |

Web (`~/daybook-web`, branch `fix/lesson-audio-fallback` at `dcd46a6`) was built and copied to `~/public_html` (old assets kept).

Database (all inserts or updates of rows with ids `eng-a1-*`, or new text rows; nothing else touched):
- English Essentials: 604 words, 10 units, 90 lessons, 1,711 exercises (`scripts/seed-english-a1.js`, run with `ENGLISH_AUDIO_BASE=https://realtime.erydu.com/media/audio/english-a1`, so audio points at recorded files and lessons have Arabic descriptions).
- Translations: 68 rows (`scripts/add-i18n-app-missing.js`) + 46 rows (`scripts/add-i18n-lesson-ui.js`), INSERT IGNORE. The Arabic wording of the first script was written from the key names and should be read by a native speaker.

Files: 784 MP3 clips in `~/realtime.erydu.com/media/audio/english-a1/` (about 11 MB), generated with the free Edge voice `en-US-AriaNeural`. To regenerate: `node scripts/english-audio.js --manifest`, then `scripts/generate-english-audio.py`.

Backups made that day: database `~/db-backups/pre-english-2026-09-30-1546.sql` (before English) and `pre-english-audio-2026-09-30-1609.sql` (before the audio/Arabic update); web files `~/public_html-backup-2026-09-30-1548`; API files `~/api-backup-english-2026-09-30/`.

Not deployed: the Flutter app (needs a build on the Mac), and the other API branches.
