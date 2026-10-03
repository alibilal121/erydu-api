# Existing HSK1 pilot contract map — WP-ZH-H1-MAP

Report only: keep chinese-basics, all hsk1 IDs and its existing 11/44 size. No content rewrite, seed entry-point invocation, migration, merge or live action. Public read timestamp: 2026-10-03T12:12:05.133998+00:00.

## What was actually checked

Fresh anonymous x-lang en/ar GETs read chinese-basics, 11 units and 44 lessons. All 11 unit and 44 lesson titles differ between English and Arabic; all 44 Arabic lesson descriptions contain Arabic. Course name changes from Mandarin Basics to الأساسيات الصينية. No target-title fields are returned. Native accuracy and database column state are not inferred from those responses.

Read main scripts/data/hsk1.js, scripts/seed-hsk1.js, __tests__/seedHsk1.test.js, pilot plan/report, ZH.md, architecture and main locale/review code. Copied the two main source modules locally and called only exported pure validate() and buildContent(): validation returned no errors; **150 words / 11 units / 44 lessons / 713 exercises**. No run(), CLI dry-run/apply, database connection, progress mapper or destructive seed path was called.

Offline type counts: multiple-choice 367, listening 83, matching 72, true-false 33, speak 88, word-order 70. All **713/713** have nonempty vocab_ids, and every referenced ID resolves to one of the 150 built vocabulary entries. **88/713** have metadata.lang zh-CN; these are all 88 speaking exercises. Other **625** exercise records omit locale. **0/713** have metadata.ar. Lesson counts range **10–24**, with **39/44 outside 10–12**. These are generated-source counts, **not live exercise counts**.

Public evidence: [course](https://realtime.erydu.com/api/learning/courses/chinese-basics), [units](https://realtime.erydu.com/api/learning/courses/chinese-basics/units), /api/learning/units/<hsk1-id>/lessons. Stored snapshot and fresh responses agree on 11/44. The older pilot report says production was not run in that session; today's public structure verifies publication shape, not whether all 713 rows/metadata match source.

## Gaps table

| Contract area | HAVE | MISSING / NOT VERIFIED | Review / owner decision |
|---|---|---|---|
| Size and IDs | Live public 11/44; original hsk1-uNN-lN and -cp IDs | Formal exception vs 12x4 not independently verified | Keep IDs and size; owner approve any future restructuring separately |
| Three titles | English base and Arabic public unit/lesson titles | No target title fields in response; Chinese target titles are not authored by seed | ENG-01 #170 plus a separate reviewed Chinese title-data WP; do not substitute English as Chinese target |
| Arabic descriptions | 44 public Arabic lesson descriptions; localized units | Native completeness/accuracy NOT VERIFIED | G4 review; source builder itself has no *_ar fields |
| Arabic exercise text | Metadata storage exists; ENG-02 #171 proposed reader | Source metadata.ar 0/713; live distribution NOT VERIFIED | Separate Arabic content WP after ENG-02; English grading options also need grading-safe localization |
| Vocabulary | Source 150 words, pinyin/English meanings, all 713 exercises linked to valid built IDs | Source translation_ar missing; live entries and links NOT VERIFIED | ENG-02 storage plus native-reviewed Arabic translations, never reassign legacy IDs |
| Locale | Source all 88 speak exercises zh-CN | 625 other source exercise locales absent; live distribution NOT VERIFIED | Add locale in a separately authorized data WP after reviewing consumers |
| Grammar / guidebooks | Unit grammar text and source sentences; character/pinyin/meaning practice | No unit guidebooks built in buildContent; live guidebook rows NOT VERIFIED | Original English/Arabic guidebook drafting + G2/G4; no copied syllabus/book prose |
| 10–12 recipe | Six playable source types (matching/speak aliases); generated counts observed | 39 source lessons exceed range, up to 24; retrieval/transfer mix not certified | Mapper propose short-session split/exception without changing learner IDs here |
| SRS | Main shared scheduler, vocab review service, source vocab_ids and words chips | Actual live scheduling/retrieval flow NOT VERIFIED | Test completion/mistake/due flow on reviewed data; links alone do not prove scheduling |
| Audio | Source audioFor creates Zhiyu URLs at streamelements | No licence/provenance manifest verified; availability/pronunciation NOT VERIFIED | Owner D9 provider/budget and reviewed replacements; no provider calls here |
| Speaking | Source speak targets and zh-CN; pilot describes on-device recognition | Transcript match is not tone grading; device capability NOT VERIFIED | Native tone listening work and platform owner tests; do not claim pronunciation certification |
| Standard version | Current course is documented legacy HSK 2.0 L1, 150-word baseline | Whole canonical word-set equality to a primary official list NOT VERIFIED | Keep legacy baseline pending owner D2; do not relabel to new syllabus from a count alone |
| Script / character skill | Simplified source and tone-marked pinyin; documented convention | Writing/stroke assessment and native tone quality NOT VERIFIED | Owner script decision; player has no certified handwriting test |

Database aggregate read did not execute: exact Desktop Commander response **“No Desktop Commander device is currently online.”** No live metadata/guidebook/vocabulary count is invented, and no settings/password contents were read/printed by the failed remote call.

## Standard-source reconciliation

Main scripts/data/hsk1.js lines 3–11 calls its canonical list official but cites github.com/drkameleon/complete-hsk-vocabulary, wordlists/exclusive/old/1.json. That is a third-party copy, not an official primary URL, and the source comment has no pinned commit or list licence. validate() proves equality to this embedded CANONICAL array and once-only lesson coverage; it does **not** independently certify official provenance or redistribution rights.

Item 9 [report PR #175](https://github.com/alibilal121/erydu-api/pull/175) read the official legacy 150-word target and current 2025/2026 examination PDF (level 1 numbered entries 300). These are different versions. That research verified counts, not every legacy headword. Owner must choose legacy retention vs a separate new-version mapping and resolve dataset provenance/rights before any bulk import. Report-only instruction prevents modifying the existing source URL/list here.

## Unit map and title gaps

Every unit's Chinese target title is missing from the public response and source builder. The Arabic values below are observed, not newly authored. Planned three-title mapping needs a reviewed Chinese title for each existing ID; preserve current themes.

| Existing unit ID | English base | Observed Arabic | Lessons | Source vocabulary entries | Chinese target title |
|---|---|---|---:|---:|---|
| hsk1-u01 | Greetings & Courtesy | التحيات والمجاملات | 4 | 12 | MISSING |
| hsk1-u02 | People & Names | الناس والأسماء | 4 | 13 | MISSING |
| hsk1-u03 | School & Friends | المدرسة والأصدقاء | 4 | 14 | MISSING |
| hsk1-u04 | Numbers & Age | الأرقام والعمر | 4 | 15 | MISSING |
| hsk1-u05 | Family & Home | العائلة والبيت | 4 | 16 | MISSING |
| hsk1-u06 | Time & Dates | الوقت والتواريخ | 4 | 14 | MISSING |
| hsk1-u07 | Food & Shopping | الطعام والتسوق | 4 | 16 | MISSING |
| hsk1-u08 | Places & Positions | الأماكن والمواضع | 4 | 12 | MISSING |
| hsk1-u09 | Getting Around & Daily Life | التنقل والحياة اليومية | 5 | 17 | MISSING |
| hsk1-u10 | Describing & Weather | الوصف والطقس | 4 | 12 | MISSING |
| hsk1-u11 | Likes, Wants & Abilities | الحب والرغبة والقدرة | 3 | 9 | MISSING |

## 44-lesson title map (no title rewrite)

| Existing lesson ID | English base | Observed Arabic title | Chinese target field |
|---|---|---|---|
| hsk1-u01-l1 | Hello & Goodbye | مرحبًا ومع السلامة | MISSING |
| hsk1-u01-l2 | Thanks & Sorry | شكرًا وآسف | MISSING |
| hsk1-u01-l3 | Questions & No | أسئلة و«لا» | MISSING |
| hsk1-u01-cp | Greetings & Courtesy — Checkpoint | التحيات والمجاملات — مراجعة | MISSING |
| hsk1-u02-l1 | I, You, He, She | أنا وأنت وهو وهي | MISSING |
| hsk1-u02-l2 | What Is Your Name? | ما اسمك؟ | MISSING |
| hsk1-u02-l3 | Who Is That? | من ذاك؟ | MISSING |
| hsk1-u02-cp | People & Names — Checkpoint | الناس والأسماء — مراجعة | MISSING |
| hsk1-u03-l1 | At School | في المدرسة | MISSING |
| hsk1-u03-l2 | Friends | الأصدقاء | MISSING |
| hsk1-u03-l3 | Reading & Writing | القراءة والكتابة | MISSING |
| hsk1-u03-cp | School & Friends — Checkpoint | المدرسة والأصدقاء — مراجعة | MISSING |
| hsk1-u04-l1 | One to Five | من واحد إلى خمسة | MISSING |
| hsk1-u04-l2 | Six to Ten | من ستة إلى عشرة | MISSING |
| hsk1-u04-l3 | How Many & How Old | كم العدد وكم العمر | MISSING |
| hsk1-u04-cp | Numbers & Age — Checkpoint | الأرقام والعمر — مراجعة | MISSING |
| hsk1-u05-l1 | My Family | عائلتي | MISSING |
| hsk1-u05-l2 | Home & Pets | البيت والحيوانات الأليفة | MISSING |
| hsk1-u05-l3 | Things at Home | أشياء في البيت | MISSING |
| hsk1-u05-cp | Family & Home — Checkpoint | العائلة والبيت — مراجعة | MISSING |
| hsk1-u06-l1 | Today & Tomorrow | اليوم والغد | MISSING |
| hsk1-u06-l2 | Dates | التواريخ | MISSING |
| hsk1-u06-l3 | Telling the Time | قول الساعة | MISSING |
| hsk1-u06-cp | Time & Dates — Checkpoint | الوقت والتواريخ — مراجعة | MISSING |
| hsk1-u07-l1 | Eat & Drink | أكل وشرب | MISSING |
| hsk1-u07-l2 | Fruit & Restaurants | فواكه ومطاعم | MISSING |
| hsk1-u07-l3 | Shopping | التسوق | MISSING |
| hsk1-u07-cp | Food & Shopping — Checkpoint | الطعام والتسوق — مراجعة | MISSING |
| hsk1-u08-l1 | This, That, Which | هذا وذاك وأيّ | MISSING |
| hsk1-u08-l2 | Where Is It? | أين هو؟ | MISSING |
| hsk1-u08-l3 | Around Town | في أرجاء المدينة | MISSING |
| hsk1-u08-cp | Places & Positions — Checkpoint | الأماكن والمواضع — مراجعة | MISSING |
| hsk1-u09-l1 | Come & Go | الذهاب والمجيء | MISSING |
| hsk1-u09-l2 | Transport | المواصلات | MISSING |
| hsk1-u09-l3 | Everyday Actions | أفعال يومية | MISSING |
| hsk1-u09-l4 | Work & Movies | العمل والأفلام | MISSING |
| hsk1-u09-cp | Getting Around & Daily Life — Checkpoint | التنقل والحياة اليومية — مراجعة | MISSING |
| hsk1-u10-l1 | Big & Small | كبير وصغير | MISSING |
| hsk1-u10-l2 | Weather | الطقس | MISSING |
| hsk1-u10-l3 | Feelings & Looks | المشاعر والمظهر | MISSING |
| hsk1-u10-cp | Describing & Weather — Checkpoint | الوصف والطقس — مراجعة | MISSING |
| hsk1-u11-l1 | Love & Like | الحب والإعجاب | MISSING |
| hsk1-u11-l2 | Can & Able | يستطيع وقادر | MISSING |
| hsk1-u11-cp | Likes, Wants & Abilities — Checkpoint | الحب والرغبة والقدرة — مراجعة | MISSING |

## Decisions / review

1. A/B: retain the legacy 150-word HSK1 baseline, or commission a distinct current-syllabus mapping?
2. A/B: approve 11/44 and variable exercise lengths as a documented exception, or request a reviewed short-session plan that preserves progress IDs?
3. Yes/no: require primary list provenance/licence and pinned version before any later HSK data import?
4. Yes/no: commission target Chinese titles and Arabic exercise/vocabulary/guidebook content after the engineering contract is ready?

Needs lang-level-mapper, lang-accuracy-reviewer, school-arabic-localizer, owner-web and owner-app review. Author does not self-review.

VERIFIED: fresh public 11/44 shape and Arabic titles/descriptions; main source/meta/audio pattern; exported pure validation/build counts, referenced-ID validity, six type counts, 88 speaking locales, 0 source Arabic objects and per-lesson count range.
NOT VERIFIED: actual live 713 exercises/150 vocabulary/metadata equality, primary official headword-set equality/licence, native Arabic/Chinese accuracy, full standard coverage, audio licence/availability/tones, actual SRS/device/browser/mobile behaviour, DB target schema and guidebook rows.
NOT RUN: destructive seed entry point, SQL aggregate (remote offline), authenticated exercise reads, full R1–R10 audit, Jest/Flutter/builds, content migration, merge or deploy.
