# Quality standard for language content

**Status:** proposal for owner approval. Binding for every work package once approved.
Goal: the best language-learning content we can build with the tools we have. Quality is checked by rules, scripts and named reviewers, not by opinion.

## 1. Teaching principles (what makes the content effective)

| Principle | What it means in a lesson |
|---|---|
| **Can-do first** | Every unit and lesson starts from a task the learner will be able to do ("order a drink", "ask the way"). Grammar serves the task. |
| **Comprehensible input (i+1)** | New material is built almost entirely from known material plus one new element. A sentence never needs a word that is not yet taught, unless the exercise gives its meaning. |
| **Small bites, then practice** | 2-4 sentences of explanation, then exercises at once. No lectures. |
| **Retrieval and spacing** | Every lesson reviews at least two earlier items. Every exercise that tests a word carries `metadata.vocab_ids` so spaced review schedules it. Mistakes come back. |
| **Production, not only recognition** | Each lesson has recognition, controlled production and, from L3, guided production. Speaking appears in every teaching lesson. |
| **Immediate, useful feedback** | Feedback in the learner's support language says why, not only "wrong". Hints help without giving the answer. |
| **Interleaving** | Checkpoints and later lessons mix patterns from several units, not only the latest. |
| **Pronunciation from day one** | Sound or script focus in unit 1; native-quality audio; slow audio at A1-A2. |
| **Know the learner's first language** | Arabic and English speakers fail in predictable places (see each language file, "Common difficulties"). Guidebooks and hints address them directly. |
| **Culture and register** | Politeness level, address forms and cultural facts are taught where learners would otherwise offend or fail (tu/usted, honorifics, keigo). |
| **Motivating but honest progress** | Difficulty rises gradually; no filler to hit counts; checkpoints measure real mastery. |

## 2. Content rules (every one is a pass/fail check)

### Accuracy and naturalness
1. Every sentence is correct and natural for a native speaker of the chosen variety. No literal translations, no textbook-only phrases.
2. One language variety per course, declared in the course record (for example Spanish: Latin-American or Spain; Arabic: Modern Standard; English: British or American). No mixing inside a lesson.
3. Spelling, accents, diacritics, punctuation and script are correct. Capitalization follows the language's norm.
4. The correct answer is really correct, and every wrong option is really wrong. No exercise has two defensible answers.
5. Distractors are plausible errors for this learner, not random words.
6. Names, places and examples are culturally appropriate and varied (gender, age, region). No stereotypes.
7. Level fit: vocabulary and grammar match the stated level and the order of the syllabus. Nothing from a later level appears untaught.

### Structure
8. Sizes follow `ARCHITECTURE.md` (units, lessons, 10-12 exercises, 6-10 new items per teaching lesson).
9. Titles in English, Arabic and the target language for course, unit and lesson (all three present).
10. Every lesson states its objective; every unit has can-do outcomes covered by the checkpoint.
11. Only app-playable exercise types, unless the owner approved an exception in writing.
12. Ids follow the pattern; no duplicates; order numbers are consecutive.

### Exercises
13. The audit script reports 0 failures on rules R1-R10 (`scripts/audit-course-draft.js`). Each warning has a written reason.
14. Hints never contain the answer; no hint sentence repeats across many exercises.
15. True/false answers are balanced inside the unit.
16. Word-order and fill-blank items have exactly one acceptable answer under the normalization the grader applies (or the alternatives are listed).
17. No exercise relies on a typed accent or special character that the grader may mark wrong (until the grading WP lands).

### Support text (Arabic and English)
18. Every exercise instruction, hint and feedback exists in English and Arabic (`metadata.ar` in drafts).
19. Arabic is natural Modern Standard Arabic, not word-for-word. A native reviewer signs it (WP kind `AR`).
20. Target-language text inside Arabic sentences keeps its own direction and script.

### Audio
21. Every heard or spoken target-language item has audio; every file has a provenance row (`audio-manifest.json`) with licence and cost; no unofficial text-to-speech endpoint.
22. Audio is clear, correctly paced (slow and normal at A1-A2), correctly stressed and pronounced, free of clipping and noise.
23. Speaking exercises set the correct speech locale. Listening exercises have a transcript in the data.

### Rights
24. No text, dialogue, exercise, image or audio is copied from a coursebook, exam or website. Word lists are used only within the licence recorded in the register. Clips are used only with cleared rights.
25. No claim of endorsement or certification by any exam body.

## 3. Review chain (a unit is `done` only after all five)

| Gate | Who | Checks | Evidence |
|---|---|---|---|
| G1 Automatic | CI Action (ENG-16); until then Claude or the owner runs the script, because agents on GitHub cannot | audit script 0 failures; JSON valid; ids and titles complete; sizes | the command output in the PR |
| G2 Language | `lang-accuracy-reviewer` (and a native speaker for ES, AR, TR, FR, DE, JA, KO, ZH where available) | rules 1-7 and 13-17 | review comment per unit: APPROVED / CHANGES with line list |
| G3 Level | `lang-level-mapper` | rules 7, 8, 10; vocabulary and grammar order against the framework | review comment |
| G4 Support text | `school-arabic-localizer` or a native Arabic reviewer | rules 18-20 and the three titles | review comment |
| G5 Platform | `owner-web` and `owner-app` (or the owner on a device) | every exercise type plays on web and app; audio plays; RTL layout works; speaking uses the right locale | walkthrough note: device, steps, result |

The owner then loads and publishes (`LOAD` and `PUB` work packages). **An agent never loads data and never publishes.**

## 4. Severity of findings

| Severity | Examples | Rule |
|---|---|---|
| Blocker | wrong answer, answer leakage, missing audio, wrong language/locale, copied text, unlicensed audio | unit cannot pass; author fixes; reviewer re-checks |
| Major | unnatural phrasing, level jump, missing Arabic, duplicate options | fix before G5 |
| Minor | style, wording, small inconsistency | fix in the same PR if cheap; otherwise a follow-up WP |

## 5. Learner testing (before publish)

- A1 and A2 units get a walkthrough by at least one real learner of the right level and one native speaker.
- Record: what confused them, where they got stuck, whether audio and hints helped. A confused learner is a defect, even if the rules pass.

## 6. After publish: measure and improve

The Agent Office and admin analytics should track, per exercise: attempts, error rate, hint use, time. An exercise with an error rate above 60% or below 5% over at least 50 attempts is flagged for review. `lang-accuracy-reviewer` reviews flagged items monthly. **Not built yet** (engineering WP ENG-09).

## 7. Definition of done by work-package kind

| Kind | Done when |
|---|---|
| SYL (syllabus) | all units and lessons named in three languages; objectives, grammar, vocabulary counts, mix per lesson; G3 approved |
| VOC (vocabulary) | list complete with translations (English, Arabic), pronunciation, examples, level source; G2, G4 approved |
| U (unit content) | JSON draft complete; G1 to G5 passed; unit sign-off record filled |
| AUD (audio) | all files listed in the manifest with licence; G5 audio checks pass |
| AR (Arabic support) | all Arabic fields present and reviewed (G4) |
| ENG (engineering) | code merged, tests pass, deployed by the owner, verified on the live site |
| LOAD / PUB | owner loaded after a backup / owner published |

## 8. What an agent must never do

No live server, database, domain or DNS change. No data loaded, no course published, no merge. No secrets. No copying of copyrighted material. No invented facts: if a source cannot be read, write NOT VERIFIED.
