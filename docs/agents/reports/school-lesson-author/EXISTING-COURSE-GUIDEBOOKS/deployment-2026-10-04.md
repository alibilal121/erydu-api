# Live language deployment — 2026-10-04

Owner instruction: “now i need everything we did to be live and deplyed”.
GitHub connection: school-lesson-author. Server: eryducom on nl1-cl8-ats1.a2hosting.com, SSH7822; actual Desktop Commander execution succeeded.

## Published inventory verified from live database

| Language/course | Units | Lessons | Guidebooks | Published |
|---|---:|---:|---:|---|
| Arabic/arabic-foundations |12|48|12|yes|
| Chinese/chinese-basics |11|44|11|yes|
| English/english-essentials |10|90|10|yes|
| French/french-a1 |12|48|12|yes|
| German/german-a1 |12|48|12|yes|
| Japanese/japanese-n5 |12|48|12|yes; labelled beginner draft|
| Korean/korean-topik1 |12|48|12|yes; labelled beginner draft|
| Spanish/spanish-explorer |12|48|12|yes|
| Turkish/turkish-journey |12|48|12|yes|

These are published beginner courses; advanced levels in the full plan remain unauthored. Japanese/Korean are not certified complete JLPT/TOPIK coverage. Independent G2 language, G3 level, G4 Arabic and G5 client reviews remain pending. Owner deployment authorization does not constitute those reviews.

## Changes and backups

- PR239 d6698a5310ab295f849802934d83bf8458cd2b35: inserted21 English/Chinese bilingual guidebooks. Exact database field readback passed. Backup: /path/to/local/workspace/backups/guidebooks-20261004T094054Z.
- PR204 aabf417a58d271d0bba4efcbf987d4f07d3e2d4d, PR205 6f290aaad7b48974822c769a2f15bb695f728d44: Japanese/Korean imported and published as beginner drafts. Each12units/48lessons/504exercises/257vocabulary/12guidebooks. All inserted values checked against readback (semantic equality for mysql2-decoded JSON). Backup absent-before ID manifest: /path/to/local/workspace/backups/japanese-korean-20261004T094340Z.
- Arabic/Turkish/French/German: is_published0→1 only. Verified12units/48lessons/504exercises each. Publication-state backup: /path/to/local/workspace/backups/course-publication-20261004T094413Z.
- PR236 ac2e9a4214170bc66f706bd14a6a000af6b98b64 (code d9541eaa0a09141aa1fe09e4fbb29640dc6d89c4): copied tested tile-aware audit CLI, syntax and byte-comparison passed. Backup: /path/to/local/workspace/backups/course-audit-20261004T094513Z.
- PR174 c040b4d4b1b99261fc18972a9b243ca16d0d18b1 including repair dependencies PR172/173: applied repaired Spanish questions/options/answers/hints and metadata.ar to504exercise rows, retaining IDs/types, current word-order tiles, recordings/images and learner progress.24true-false changes balance answers; one malformed email answer corrected. Existing English question quoting and blank/option/hint repairs also applied. Backup complete curriculum rows: /path/to/local/workspace/backups/spanish-repair-arabic-20261004T095044Z.
- Previously deployed web23/24 (stickers/unit covers, recorded-only audio handling) and Spanish word-order mobile repair remain live. No new web build needed this run.

Backups contain curriculum rows or deployment manifests only, never committed. Database imports ran in transactions with row locks and collisions/shape/count checks. No learner-table reads/writes. No secrets printed/copied. No billing, audio generation, images, admin, domains/.htaccess, Flutter release, merges or shared API restart. Another agent's dirty school files were preserved. Audit CLI is the only newly modified production source file; runtime localization helpers were already present and public title localization was verified.

## Verification actually performed

- Public /api/learning/courses?lang=en and ?lang=ar: HTTP200, all nine languages published; names switch between English/Arabic.
- Japanese and Korean Arabic unit endpoints: HTTP200,12 localized units each.
- Japanese unit1 Arabic lesson endpoint: HTTP200,4 Arabic titles. Korean unit1 English endpoint: HTTP200,4 English titles.
- Learner /learn/japanese-n5 and /learn/korean-topik1: HTTP200. This verifies serving the application shell, not authenticated gameplay.
- Live database guidebook counts shown above; actual deployed serializeGuidebook helper checked45 new guidebooks in both locales (90checks), fields nonempty and Arabic titles selected.
- Guidebook HTTP endpoint returned401 without login. Authenticated rendering is NOT VERIFIED; did not bypass auth.
- Spanish after-deploy snapshot taken from actual database:504rows,504Arabic support objects. Actual deployed audit CLI:12units/48lessons,0failures/0warnings.
- Server staging test results previously completed on exact code: JA33suites/223tests; KO34/227; guidebooks22/183; audit22/190, all passed. No unnecessary repetition after documentation-only changes.
- Japanese/Korean audit still96 missing-recording failures each. Audio remains empty by owner instruction; not a passing audio gate.
- New deploy scripts: node --check passed; guarded imports/readback ran. Earlier attempts rolled back without partial commits when JSON/nullable comparison mismatches were caught; final comparisons corrected, readback passed.
- No open freeze issues were found before deployment.

## Not verified / not run

Independent native-language accuracy, vocabulary/level scope, Arabic review, authenticated learner/studio rendering, RTL/mobile, speaking grading and recordings/voice quality: not verified.
Flutter build/store deployment and audio/image generation: not run.
Full advanced language plan: not completed. Course publication is distinct from all levels and quality gates being finished.

## Recovery guidance

Do not rerun archived deployment scripts blindly; they intentionally stop on existing data/ID collisions. Before rollback, check whether learner progress or other agents' curriculum changes have since arrived. Publication flags can be restored from publication-before.json; existing Spanish fields from exercises-before.json; audit script from its backup. New Japanese/Korean and EN/ZH guidebook rows were absent before insertion: their ID manifests define scope, but deletion after learner use needs a separate reviewed recovery plan. No broad database restore or learner-data deletion is authorized or performed here.
