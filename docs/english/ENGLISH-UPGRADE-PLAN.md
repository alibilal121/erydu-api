# English Learning Upgrade Plan

Status: **DRAFT - waiting for the owner to approve the curriculum (section 4).** No agent may write or import English content, change code, or touch the live server/database until the owner says "go" for that exact step.

Applies to: `erydu-api` (content, seeds, migrations), `daybook-admin` (Lesson Studio, import, AI generators), `daybook-web`, `daybook-app` (Flutter).
Rules that always apply: `AGENTS.md` golden rules (branch + pull request, owner merges, no secrets, backups before live changes, "not run" if not run). Agents follow `docs/agents/scopes.json` (branch `agent/<id>/<topic>`, commit trailer `Agent: <id>`).

## 0. Read this first (review notes and prerequisites)

The plan below is sound. These points come from the HSK1 pilot and the end-to-end audit, and they change how English must be built.

**Prerequisites (fix or confirm before English lessons are imported):**

| # | Issue | Why it matters for English | Status |
|---|---|---|---|
| P1 | Word-order answer is joined with **no spaces** (web `Lesson.jsx`; server compares strict `===`) | Chinese passes. "I am a student" can never equal "Iamastudent", so **every English word-order answer would be marked wrong**. Needs: join with a space for space-separated languages (web + Flutter) and a server compare that ignores spaces/case. | Open. Must be fixed in web, Flutter and API together. |
| P2 | Server grading is strict string equality (no trim, case, Unicode normalisation) | "Hello." vs "hello", curly vs straight apostrophes in "I'd like", trailing spaces. Author answers carefully and normalise on the server. | Open (audit finding). |
| P3 | Exercise `type` is a database ENUM; invalid values are silently stored as an empty string | The admin Lesson Studio offers `clip`, which is not in the ENUM. Never author types outside: multiple-choice, fill-blank, match, listening, speaking, word-order, true-false, unscramble, sentence-builder, word-guess, word-search, crossword, spin-wheel. Add server-side type validation to every exercise writer. | Open. |
| P4 | Flutter has **no screen** for unscramble, sentence-builder, word-guess, word-search, crossword, spin-wheel; matching is not graded; no spoken-word fallback; result screen has no "Next lesson" | English lessons must only use: multiple-choice, true-false, fill-blank, match, listening, speaking, word-order until the Flutter gaps are closed. | Open. |
| P5 | Progress JSON columns arrive already decoded (mysql2 3.24.4) | Older code lost completed lessons. Fixed live by hotfix; branch `fix/progress-json-columns` not merged. English progress will be wrong on any server without it. | Hotfix live; PR not opened. |
| P6 | Audio links: the old StreamElements links are dead | English audio must be real MP3 files (see `scripts/hsk1-audio.js`, branch `feat/hsk1-real-audio`) plus the browser-voice fallback. Speaking rows must not carry an `audio_url` that gives the answer away. | Pipeline exists on a branch. |
| P7 | Question order: API sorts by `difficulty` first | Authored `order_number` is not respected unless difficulty is equal. Decide: difficulty ramp or authored order (branch `fix/exercise-order-stable`). | Owner decision needed. |
| P8 | Translations table: UI texts must go through i18n keys; new keys need EN + AR rows | Every new learner-facing string. | Ongoing rule. |

**Corrections to the plan:**

- Section 1 says "ENGLISH-ONLY or SHARED". Flutter has no per-language code paths today, so almost every Flutter change is SHARED. Treat every Flutter change as SHARED by default and require the regression run in section 10 (Arabic, Mandarin, Spanish, Turkish) for it. Only content is English-only.
- Section 20: "AI generates, human reviews". Add: the reviewer for English is a named fluent human. No AI-generated item is imported without a recorded approval (`lang-accuracy-reviewer APPROVED`).
- The claim "English Essentials has 0 units / 0 lessons / 0 exercises" comes from an earlier read-only audit. Re-verify with a read-only GET before starting; it is not verified in this document.
- Hearts/streak/XP race conditions and client-trusted XP (audit findings) should be fixed before English rewards and achievements are tuned, or the numbers will not be trustworthy.

## 1. Scope

**Will change:** English course content and structure; units, lessons, vocabulary, grammar notes, exercises, listening, speaking prompts, stories, roleplay scenarios, review/mistake content, English-specific admin configuration, and progression/flow only where the existing implementation needs it.

**Will not change:** Arabic, Mandarin, Spanish, Turkish courses; the School feature; the general learning architecture (unless a technically necessary shared fix is found, and then it is labelled SHARED and regression-tested).

**Will not do:** create another learning architecture; replace the exercise engine, vocabulary, speaking, roleplay, story, gamification or offline systems; add features because they sound useful; push to `main`; change live server/database/domains.

## 2. Course structure (CEFR)

`English Essentials` today: 0 units (to be re-verified). Stages: A1 survival, A2 everyday, B1 independent, B2 confident, C1 advanced.

**First release: complete A1 then A2.** Later stages reuse the same architecture.

## 3. A1 unit framework (themes; exact counts to be fixed at approval)

1 Introductions - 2 People & Family - 3 Everyday Life - 4 Home - 5 Food & Drinks - 6 Shopping - 7 Places & Directions - 8 Work & Study - 9 Communication - 10 Everyday Conversations (review + speaking).

A2 is designed the same way once A1 is approved.

## 4. Approval gate: the detailed curriculum (NEXT STEP)

Before any content or code, the English lead agent produces and the owner approves one table:

`level -> unit -> lesson -> objective ("I can ...") -> target vocabulary (controlled list) -> grammar/phrases -> exercise mix -> listening -> speaking task -> story/roleplay link`

Suggested size limits for review: 8-14 lessons per unit; 6-12 new words per lesson; 10-14 exercises per lesson; every new word reappears in at least 3 later lessons/activities.

## 5. Lesson model

Objective -> Vocabulary -> Grammar (through a real situation, not "Present Simple Tense") -> Listening -> Practice -> Speaking -> Review.

Example: "Ordering Coffee" - order a drink, ask for a size, understand a simple order. Words: coffee, tea, milk, sugar, large, small, water, please. Phrases: "I'd like...", "Can I have...?", "Would you like...?". Roleplay: customer and cafe worker. New words enter SRS review.

Not every lesson needs every exercise type; the mix follows the objective.

## 6. Vocabulary

Use the existing vocabulary system. Per word: English word, translation (EN + AR), pronunciation, part of speech, example sentence and its translation, audio, image where useful, tags, difficulty. Small controlled sets; lesson vocabulary -> exercises -> speaking/story -> review.

## 7. Grammar, exercises, listening, speaking

- **Grammar** supports communication (A1 order: pronouns, be, subject+verb, possessives, articles, plural, demonstratives, present simple, questions, negatives, prepositions, there is/are, can/can't, imperatives, present continuous, basic past, future expressions). Exact order is fixed against vocabulary in section 4.
- **Exercises:** use only types listed in P4 until Flutter gaps close. One clearly correct answer, good distractors, no accidental clues, correct answer not always first, no repeated questions in a lesson.
- **Listening:** A1 short sentences, A2 short conversations, B1 longer, B2+ natural speech; built on known vocabulary; transcript and answer checked.
- **Speaking:** every task has a purpose (introduce yourself, order a coffee, ask directions...). Progression controlled -> guided -> semi-free -> free. The stored `correct_answer` is the target sentence; do not put its audio in the row.

## 8. Roleplay, stories, guidebook, mistakes, review

- **Roleplay:** use the existing feature; tag each scenario with level/unit/lesson.
- **Stories:** existing system; mostly known words plus a few new ones (read -> listen -> questions -> vocabulary).
- **Guidebook:** short practical notes linked to lessons, with examples and common mistakes.
- **Mistakes:** mistake -> correct answer -> grammar note -> related vocabulary -> similar exercises.
- **Review:** all new vocabulary is scheduled in the existing SRS.

## 9. Progress, rewards, completion, resume, offline

- Progress screen: first check what the existing backend data can show (level, unit, lessons, words learned, listening/speaking counts, stories, review, mistakes) before any redesign.
- Rewards use existing XP, streak, hearts, gems, daily goal, achievements, quests. Lesson completion must keep XP, progress, hearts, mistakes, vocabulary, review, streak and completion state in sync (verified by test).
- Resume: the backend saves partial attempts (web resumes; Flutter to be checked). Any Flutter change is SHARED and backward compatible.
- Offline: test English against the existing download/sync system; build nothing new.

## 10. Testing

**English journeys:** new learner (language -> English Essentials -> unit 1 -> lesson 1 -> exercises -> completion -> XP -> progress -> review -> next lesson); returning learner (resume); mistake flow; speaking; roleplay; story; offline (download, go offline, learn, restore, sync).

**Regression (required for every SHARED change):** Arabic, Mandarin, Spanish, Turkish - course -> units -> lessons -> exercises still load and play.

**Automated:** a seed/import test like `__tests__/hsk1*.test.js` for English: types inside the ENUM, exactly one correct answer, answer present in options, no duplicate questions, matching pairs unique, audio files exist. Web: the lesson bot in the audit scratchpad plays a whole course through the UI; repeat it for English. Flutter: `flutter analyze && flutter test` on the owner's Mac (not run in the cloud).

## 11. Quality checklist per lesson (reviewer signs)

Language: correct, natural English, correct translations. Difficulty: right CEFR level, vocabulary load, sentence complexity. Exercises: one correct answer, good distractors, no clues. Listening: clear audio, transcript correct. Speaking: achievable, level-appropriate. Story: natural dialogue, known vocabulary.

## 12. Content pipeline

Curriculum design (approved by owner) -> generate content (AI allowed) -> human review (recorded) -> import as a seed script / Lesson Studio JSON in a branch (script only, dry-run by default, `--apply` needs owner "go" and a fresh database backup) -> Flutter + web testing -> QA -> owner merges -> owner-approved publish. AI never publishes unreviewed English content.

Use existing tools: Course Import, Vocabulary Manager, AI Vocabulary/Exercise/Story generators, Lesson Studio, Hear-it. Follow `scripts/seed-hsk1.js` as the pattern (idempotent, transactional, dry-run default).

## 13. Implementation map (filled in after approval of section 4)

| Area | File / capability | Current problem | Required change | English-only / SHARED |
|---|---|---|---|---|
| Content | seed script `scripts/seed-english-a1.js` (new) | none yet | author from approved curriculum | English-only |
| Flutter | `lib/screens/learning/exercises/word_order.dart` | joins without spaces (to confirm) | space-aware join (P1) | SHARED |
| Flutter | `exercises/matching.dart`, exercise_screen.dart | matching not graded (audit) | grade + submit | SHARED |
| Flutter | `lesson_screen.dart` result | no Next lesson | add | SHARED |
| Web | `Lesson.jsx` word-order submit | joins with `''` | space-aware join (P1) | SHARED |
| API | `routes/learningRoutes.js` submit | strict equality | normalised compare (P2) | SHARED |
| API | exercise writers (admin, tools, AI, import) | no type validation | validate against ENUM (P3) | SHARED |
| Admin | Lesson Studio `clip` type | not in ENUM | remove or add to ENUM by migration | SHARED |

Rows are proposals from the audit and are not verified by running English content; the Flutter rows are from reading code (Flutter SDK not available in the cloud: "not run").

## 14. Next steps for the agent

1. Read this file and `AGENTS.md`. Re-verify the English course state with read-only GETs.
2. Produce the detailed curriculum table (section 4) as a pull request against this folder (`docs/english/CURRICULUM-A1.md`). Do **not** write lessons or code yet.
3. Wait for the owner's approval of the curriculum, then work in the order: prerequisites P1-P4 -> A1 content -> audio -> A2 -> stories/roleplay links.
