# Language Learning Feature — Upgrade Plan

**Status:** Planning only. Nothing in this document has been executed. No rows were deleted, no code was changed, no migrations were run. Everything below is a proposal for a human to approve, edit, or veto.

**Scope:** `erydu-api` (Node/Express + MySQL), `daybook-web` (React), `daybook-app` (Flutter). All three repos audited on `main` as of 2026-09-26.

**Audit method note:** This planning session had no direct MySQL credentials (no reachable `.env` / DB host in the environment it ran in). All data-model and content facts below were established by calling the backend's own **read-only GET endpoints** at `https://realtime.erydu.com/api/...` — the same `SELECT *` queries the app already runs, just observed through the HTTP layer instead of a raw `node -e` DB call. No write requests were made. Every fact quoted below (row IDs, titles, column names, exercise payloads) came from an actual live response, not a guess; the raw responses are reproducible with `curl`.

---

## 1. Data Model, As Verified

### 1.1 Table shapes (inferred from full-row API responses, since `SELECT *` is used everywhere)

**`courses`**: `id, language, name, description, icon, level, is_published, image_url, audio_url, created_at, parent_course_id, version, price, currency, is_free, stripe_price_id`

**`units`**: `id, course_id, title, description, order_number, vocab_count, created_at, scheduled_release, video_url`

**`lessons`**: `id, unit_id, title, description, order_number, type ('regular'|'checkpoint'|'story'), xp_reward, estimated_time, created_at, scheduled_release, legendary_xp, video_url` (+ server-computed `completed` when a JWT is presented)

**`exercises`**: `id, lesson_id, type, question, options (JSON array), correct_answer, audio_url, video_url, metadata, image_url, hint, difficulty, xp_reward, created_at, order_number`

Confirmed exercise `type` values in production content: `multiple-choice`, `listening`, `fill-blank`, `true-false`, `word-order`. The UI on both platforms also implements a `matching` type (see §2), but no exercise in the database currently uses it.

**`practice_mistakes`**: `id, user_id, exercise_id, lesson_id, course_id, user_answer, correct_answer, wrong_count, correct_streak, last_seen_at, resolved` — a per-user wrong-answer tracker, resolved after 3 correct reviews in a row (`erydu-api/routes/practiceRoutes.js`).

**`vocabulary`**: `id, course_id, word, translation, pronunciation, part_of_speech, gender, example_sentence, example_translation, image_url, audio_url, tags, order_number` — admin-authored word list, CRUD only (`erydu-api/routes/vocabularyRoutes.js`, gated by `auth + admin` middleware).

**`legendary_progress`**: per-user, per-lesson `completed, best_score, attempts` — powers a "legendary" (perfect-score, no hearts lost) replay mode.

Route tracing: `GET /api/learning/courses` → `SELECT * FROM courses`; `GET /api/learning/courses/:id/units` → `SELECT * FROM units WHERE course_id=?`; `GET /api/learning/units/:unitId/lessons` → `SELECT * FROM lessons WHERE unit_id=?` (this is the endpoint both frontends were just fixed tonight to actually call); `GET /api/learning/lessons/:lessonId/exercises` → `SELECT * FROM exercises WHERE lesson_id=? ORDER BY difficulty`. All confirmed by reading `erydu-api/routes/learningRoutes.js` and cross-checking live responses.

### 1.2 Content inventory (live, verified via `GET /api/learning/...`)

| Course | Units | Real lessons | Published? |
|---|---|---|---|
| `chinese-basics` (Mandarin Basics) | 4 real (+1 debris, see §3) | 24 (6×4), each with 15–21 exercises | yes |
| `arabic-foundations` | 0 | 0 | yes |
| `english-essentials` | 0 | 0 | yes |
| `spanish-explorer` | 0 | 0 | yes |
| `turkish-journey` | 0 | 0 | yes |
| `school` | 0 | 0 | yes |

All 6 courses are marked `is_published: 1`. Five of them are empty shells. This isn't a crash risk — the Flutter `CourseDetailScreen` (`lib/screens/learning/course_detail_screen.dart:170`) renders a `DbEmptyState` ("No units yet") when the unit list is empty, so nothing breaks — but a learner can pick any of 6 "Beginner" courses on the course-selector screen and 5 of them are a dead end. That's a product decision to flag, not a bug to fix in code.

Chinese Basics unit list (`GET /learning/courses/chinese-basics/units`), in the order the API returns them:

| id | title | description | order_number | vocab_count |
|---|---|---|---|---|
| `3` | **totest** | **testeer** | 1 | 0 |
| `chinese-unit-1` | Greetings & Basics | Learn to greet, introduce yourself, count, and talk about family. | 1 | 42 |
| `chinese-unit-2` | Numbers & Counting | Learn numbers, counting, and basic math in Chinese. | 2 | 25 |
| `chinese-unit-3` | Family & Relationships | Learn family member names and relationship vocabulary. | 3 | 30 |
| `chinese-unit-4` | Food & Drinks | Learn food, drinks, fruits, and restaurant phrases | 4 | 0 |

Unit `3` shares `order_number: 1` with `chinese-unit-1` — an ordering collision, which is itself evidence it was never meant to ship.

Chinese Unit 1 (`chinese-unit-1`) lessons and real exercise counts, pulled directly:

| id | title | type | exercises | types present |
|---|---|---|---|---|
| lesson-1-1 | Greetings | regular | 20 | multiple-choice ×9, listening ×3, fill-blank ×3, true-false ×3, word-order ×2 |
| lesson-1-2 | Introductions | regular | 16 | multiple-choice ×7, listening ×3, fill-blank ×2, true-false ×2, word-order ×2 |
| lesson-1-3 | Numbers 1–10 | regular | 18 | multiple-choice ×9, listening ×3, fill-blank ×3, true-false ×3 |
| lesson-1-4 | Family | regular | 16 | multiple-choice ×7, listening ×3, fill-blank ×2, true-false ×2, word-order ×2 |
| lesson-1-5 | Yes / No | checkpoint | 15 | multiple-choice ×7, listening ×3, fill-blank ×2, true-false ×2, word-order ×1 |
| lesson-1-6 | Unit review | checkpoint | 20 | multiple-choice ×11, true-false ×3, fill-blank ×2, word-order ×2, listening ×2 |

This is genuinely real content — hanzi, pinyin hints, per-word TTS audio, images, difficulty tiers. It is not placeholder. It is, however, uneven in a few specific, fixable ways (§1.4). Unit 4 (Food & Drinks) was also spot-checked and has 21 real exercises on its first lesson despite showing `vocab_count: 0` in the units table — that field looks stale/unmaintained rather than indicative of missing content, and is worth a one-line note to whoever maintains the CMS.

### 1.3 The debris (exact IDs, for approval before deletion)

1. **`units.id = 3`**, `course_id = 'chinese-basics'`, `title = 'totest'`, `description = 'testeer'`, `order_number = 1` (collides with `chinese-unit-1`), `created_at = 2026-09-21T16:13:25Z`.
2. **`lessons.id = '9'`**, `unit_id = '3'`, `title = 'to lest'`, `description = ''` (empty), `order_number = 1`, `type = 'regular'`, `created_at = 2026-09-21T16:13:59Z`, and **zero exercises** (`GET /learning/lessons/9/exercises` → `[]`).

Reasoning: both titles are literal typos of "to test" / "test" ("totest", "testeer", "to lest"), the lesson has no exercises at all (a real lesson never ships with 0), the unit's `order_number` collides with a real unit, and the creation timestamps (Sept 21) are ~12 days after the rest of the Chinese course was seeded (Sept 9–11), consistent with a one-off manual debugging entry rather than a batch content import. Recommendation: **delete `lessons.id=9` first (FK-safe), then `units.id=3`.** No other tables reference these IDs based on the routes audited (`practice_mistakes`, `legendary_progress`, `lesson_attempts` are all keyed by user activity and would simply have zero rows for a lesson nobody ever played).

This is a recommendation, not an action — a human should run the two-row check themselves (e.g. confirm no `lesson_attempts` rows exist for lesson `9`) before deleting.

### 1.4 Quality issues inside the *real* content (not debris — bugs to fix, not rows to delete)

- **Broken fill-blank exercise**, `lesson-1-1-ex-13`: question is `Complete: "n___" means "Hello"`, `options: ["ǐx", "ab", "qq"]`, `correct_answer: "ǐ hǎo"`. The blank pattern (`n___`) doesn't match the shape of any option or the answer; a learner has no way to reason to the right answer from the choices given. This looks like a template that generated pinyin-splitting exercises programmatically and got the substring boundaries wrong. Worth auditing all `fill-blank` exercises across the 24 lessons for the same bug class, not just this one instance.
- **Placeholder videos on the two checkpoint lessons**: `lesson-1-5` and `lesson-1-6` both have `video_url: https://www.youtube.com/embed/dQw4w9WgXcQ` — the "Rick Astley — Never Gonna Give You Up" rickroll ID. This is almost certainly a developer placeholder that was never swapped for a real recap/review video before the lesson data was marked live.
- **Audio is single-voice robotic TTS**, generated on the fly via a third-party endpoint (`api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=...`) rather than native-speaker recordings. Functional, but low pedagogical quality for pronunciation modeling, and an external runtime dependency for every exercise's audio playback (no caching/fallback observed in the routes).
- **`units.vocab_count`** looks like a denormalized, manually-maintained counter (`chinese-unit-4` shows `0` despite the unit having real lessons/exercises) — likely just stale, but flags that this field probably isn't recomputed anywhere and shouldn't be trusted for reporting.

---

## 2. Architecture Audit — Frontends

### 2.1 What's already solid

- **Deliberate platform parity.** The Flutter `ExerciseScreen` (`daybook-app/lib/screens/learning/exercise_screen.dart`) is explicitly commented `// Exercise runner — matches React pages/learning/Lesson.jsx flow`, and the exercise-type switch statements line up 1:1 between `daybook-web/src/pages/learning/Lesson.jsx` and the Flutter screen (`multiple-choice`, `listening`, `fill-blank`, `true-false`, `matching`, `word-order`).
- **Gamification core is real, not decorative**: hearts (server-owned, admin-configurable max/regen via `services/heartsService.js`, not a hardcoded `5`), XP with levels (`XP_PER_LEVEL = 100`), combo streaks, best-combo tracking, a "legendary" perfect-run mode per lesson (`legendary_progress` table), an achievements system driven by DB-defined criteria (`lessons_completed`, `days_streak`, `xp_earned`, `units_completed`), and a partial-attempt save (`lesson_attempts`, `POST /progress/attempt/:lessonId`) so a learner can resume mid-lesson.
- **Per-unit progression lock** was added tonight on both platforms (can't reach unit N+1 until unit N's lessons are all complete) — this is a correct, standard Duolingo-style gate and now actually reflects reality since both clients fetch lessons per-unit correctly.
- **Empty-state handling** on the course list is graceful (`DbEmptyState`, "No units yet"), so the 5 empty courses don't produce a broken screen.

### 2.2 Gaps found (verified, not assumed)

1. **The mistake-review feature is fully built on the backend and completely dead on both frontends.** `practice_mistakes` table, `GET /learning/practice/mistakes` (list), `POST /learning/practice/mistakes` (record a wrong answer), and `POST /learning/practice/mistakes/:id/correct` (mark reviewed, auto-resolves after 3 correct in a row) all exist and work. But grepping both clients end-to-end: `daybook-app`'s `PracticeProvider` only ever calls the **GET** and the **mark-correct** endpoints — nothing in `ExerciseScreen._submit()` (where a wrong answer is scored) ever calls `POST /learning/practice/mistakes` to actually record the mistake. Same story in `daybook-web`: `Mistakes.jsx` only `GET`s the list; nothing in `Lesson.jsx`'s wrong-answer path posts a new mistake. Net effect: the "Mistakes" screen in the practice hub, on both platforms, will always show an empty list, because nothing ever writes to the table it reads from during normal lesson play.
2. **No true spaced repetition anywhere.** The closest thing is the mistake-review "3 correct in a row resolves it" counter — but that's an immediate-retry streak, not an interval-based/forgetting-curve schedule (no `next_review_at`, no increasing intervals, no per-item ease factor). The `vocabulary` table has no learner-facing review flow at all — it's admin CRUD only, gated by `auth + admin` middleware. There's a `studentService.js` comment referencing "spaced-repetition schedule" but that's scoped to the separate `school` curriculum feature, not the language-course vocabulary/exercises.
3. **No speaking/pronunciation practice inside the actual lesson flow.** `daybook-app` has `speaking_prompt_screen.dart`, `speaking_review_screen.dart`, `speaking_submitted_screen.dart` and `daybook-web` has `SpeakingPrompt.jsx` (both use `MediaRecorder`/`getUserMedia`), but these are wired to a separate `speaking_prompts` / `speaking_submissions` table and a standalone "Practice Hub" flow — not to any exercise `type` a lesson can contain. A learner can complete all 24 real Chinese lessons and never once speak Chinese out loud into the app as part of the core curriculum.
4. **Exercise-type variety is real but shallow past the first tier.** Five types are implemented and used (`multiple-choice`, `listening`, `fill-blank`, `true-false`, `word-order`); a sixth (`matching`) is implemented in both UIs but has zero exercises using it anywhere in the database. There's no cloze/sentence-building-from-audio, no "type what you hear," no picture-description free-response, no listening-and-speaking combo.
5. **`type: 'story'` lessons are a supported enum value with zero real content.** Neither of the two populated courses uses it; the standalone `stories` table / `StoryReader.jsx` / `story_reader_screen.dart` appear to be a parallel, separately-authored reading feature rather than lessons of type `story`.
6. **Audio dependency risk**: every exercise's pronunciation audio is a live third-party TTS URL constructed at content-authoring time (`streamelements.com`), not a stored/CDN'd asset. If that free API changes or rate-limits, every lesson's audio silently breaks with no fallback observed in the fetch/playback code.

---

## 3. Removal Candidates — For Human Approval, Not Yet Actioned

| Table | Row(s) | Why remove | Risk if wrong |
|---|---|---|---|
| `lessons` | `id = '9'` (title "to lest", unit_id `3`) | Empty description, 0 exercises, orphaned test artifact, created well after real content seeding | Low — delete first, no FK dependents expected once confirmed no `lesson_attempts`/`practice_mistakes` rows reference it |
| `units` | `id = '3'` (title "totest", course_id `chinese-basics`) | Typo'd title/description, `order_number` collides with `chinese-unit-1`, contains only the debris lesson above | Low — delete after the lesson above; re-verify no other lessons were ever attached to unit `3` before deleting |

**Before deleting, a human should run (read-only) verification queries**, e.g.:
```sql
SELECT * FROM lesson_attempts WHERE lesson_id = '9';
SELECT * FROM practice_mistakes WHERE lesson_id = '9';
SELECT * FROM legendary_progress WHERE lesson_id = '9';
SELECT * FROM lessons WHERE unit_id = '3';  -- should return only id '9' after that lesson is gone
```
If any of the first three return rows, treat that as a signal a real user actually opened this lesson, and reconsider before deleting (or at minimum, note it).

**Not proposed for deletion, but flagged for a product decision:** the 5 completely empty, `is_published: 1` courses (Arabic, English, Spanish, Turkish, School). These aren't debris — they're presumably intentional placeholders for future content — but shipping them as "Beginner, published, pick me" with zero units is a content gap, not a deletion candidate. Recommend either (a) building them out to the Unit-1 quality bar in §4, or (b) setting `is_published = 0` until at least one unit exists, so the course picker doesn't advertise dead ends. That's a call for whoever owns the content roadmap, not something this plan does.

---

## 4. Proposed Real Unit 1 — Chinese Basics ("Greetings & Basics")

Chinese Unit 1 already has real content, so this section is deliberately **not** "fill an empty unit" — it's a concrete, fully-worked revision at the quality bar the audit above says is missing: every exercise's blank/options actually make sense, checkpoint lessons get real review video slots instead of a rickroll link, and the exercise-type mix is used consistently across all 6 lessons. It keeps the existing schema exactly (`type`, `options`, `correct_answer`, `hint`, `difficulty`, `xp_reward` — no invented fields), so it can be applied either as a direct content fix to `chinese-unit-1`, or used as the authoring template for building out Arabic/English/Spanish/Turkish Unit 1s.

### Lesson 1.1 — Greetings
**Teaches:** hello, goodbye, thank you, please, sorry, good morning — the minimum social kit.

| # | Type | Question | Options | Correct answer | Hint |
|---|---|---|---|---|---|
| 1 | multiple-choice | How do you say "Hello" in Chinese? | 你好 / 谢谢 / 再见 / 对不起 | 你好 | Pinyin: nǐ hǎo |
| 2 | multiple-choice | How do you say "Thank you"? | 你好 / 谢谢 / 不客气 / 再见 | 谢谢 | Pinyin: xiè xiè |
| 3 | multiple-choice | How do you say "You're welcome"? | 谢谢 / 不客气 / 你好 / 再见 | 不客气 | Pinyin: bú kè qi |
| 4 | true-false | "再见" means "Good morning" | true / false | false | 再见 = goodbye |
| 5 | listening | Listen and choose what you hear | 你好 / 谢谢 / 再见 / 对不起 | 再见 | (plays audio for 再见) |
| 6 | fill-blank | 早上___ (good morning) — fill the missing character | 好 / 见 / 谢 | 好 | Same 好 as in 你好 |
| 7 | word-order | Arrange the characters to say "Hello" | 你 / 好 | 你好 | Starts with 你 |
| 8 | multiple-choice | How do you say "Sorry"? | 对不起 / 谢谢 / 你好 / 再见 | 对不起 | Pinyin: duì bù qǐ |

### Lesson 1.2 — Introductions
**Teaches:** "My name is...", "What is your name?", "Nice to meet you."

| # | Type | Question | Options | Correct answer | Hint |
|---|---|---|---|---|---|
| 1 | multiple-choice | "我叫..." means... | My name is... / Your name is... / What's your name? / Goodbye | My name is... | 我 = I, 叫 = am called |
| 2 | fill-blank | 你___什么名字？(What is your ___?) | 叫 / 好 / 谢 | 叫 | Same 叫 as "我叫" |
| 3 | multiple-choice | "很高兴认识你" means | Nice to meet you / See you later / Thank you very much / I'm sorry | Nice to meet you | 高兴 = happy/glad |
| 4 | listening | Listen: is the speaker asking a question or making a statement? | question / statement | question | Rising intonation on 吗/什么 |
| 5 | word-order | Arrange to ask "What is your name?" | 你 / 叫 / 什么 / 名字 | 你叫什么名字 | Starts with 你 |
| 6 | true-false | "认识你" means "to know/meet you" | true / false | true | 认识 = to know (a person) |

### Lesson 1.3 — Numbers 1–10
**Teaches:** 一 through 十, counting fluently, "how many."

| # | Type | Question | Options | Correct answer | Hint |
|---|---|---|---|---|---|
| 1 | multiple-choice | What is 五 (5)? | 3 / 4 / 5 / 6 | 5 | Pinyin: wǔ |
| 2 | multiple-choice | What is "8" in Chinese? | 七 / 八 / 九 / 十 | 八 | Pinyin: bā |
| 3 | listening | Listen and pick the number | 二 / 六 / 九 / 十 | 六 | Pinyin: liù |
| 4 | fill-blank | 七 + ___ = 十 (7 + ? = 10) | 三 / 二 / 四 | 三 | 三 = 3 |
| 5 | true-false | 十 is greater than 九 | true / false | true | 十=10, 九=9 |
| 6 | word-order | Arrange to count "one, two, three" | 一 / 二 / 三 | 一二三 | Starts with 一 |

### Lesson 1.4 — Family
**Teaches:** mother, father, older/younger sibling, "This is my...".

| # | Type | Question | Options | Correct answer | Hint |
|---|---|---|---|---|---|
| 1 | multiple-choice | 妈妈 means | Father | Mother | Sister | Brother → **Mother** | Pinyin: mā ma |
| 2 | multiple-choice | 爸爸 means | Mother / Father / Brother / Grandmother | Father | Pinyin: bà ba |
| 3 | listening | Listen and choose the family member | 妈妈 / 爸爸 / 哥哥 / 姐姐 | 哥哥 (older brother) | Pinyin: gē ge |
| 4 | fill-blank | 这是我的___ (This is my mother) | 妈妈 / 谢谢 / 再见 | 妈妈 | 这是我的 = this is my |
| 5 | true-false | 姐姐 means "younger sister" | true / false | false (it means older sister) | 姐姐 = older, 妹妹 = younger |
| 6 | word-order | Arrange to say "This is my father" | 这 / 是 / 我的 / 爸爸 | 这是我的爸爸 | Starts with 这 |

### Lesson 1.5 — Yes / No (checkpoint)
**Teaches:** 是/不是 (is/is not), 对/不对 (correct/incorrect), agreeing and disagreeing — a genuine mid-unit checkpoint mixing everything above.

| # | Type | Question | Options | Correct answer | Hint |
|---|---|---|---|---|---|
| 1 | multiple-choice | How do you say "Yes, that's right"? | 对 / 不对 / 不是 / 再见 | 对 | Pinyin: duì |
| 2 | true-false | 不是 means "yes, it is" | true / false | false | 不 negates, so 不是 = "is not" |
| 3 | listening | Listen: agreement or disagreement? | agree / disagree | disagree | Listen for 不 |
| 4 | fill-blank | 我___叫David (My name is *not* David) | 不 / 是 / 好 | 不 | 不 negates 叫 |
| 5 | multiple-choice (recap, Lesson 1.1 vocab) | "你好" means | Hello / Goodbye / Thanks / Sorry | Hello | — |
| 6 | multiple-choice (recap, Lesson 1.3 vocab) | 五 + 五 = ? | 九 / 十 / 八 / 六 | 十 | 5+5=10 |
| 7 | word-order | Arrange to say "That is not correct" | 那 / 不 / 对 | 那不对 | Starts with 那 |
| **Checkpoint video slot** | — | — | — | — | *Replace current rickroll placeholder `dQw4w9WgXcQ` with a real 60–90s recap video of Lesson 1.1–1.4 vocabulary.* |

### Lesson 1.6 — Unit review (checkpoint)
**Teaches:** nothing new — a cumulative mixed-type review pulling from all of 1.1–1.5, gating entry to Unit 2.

| # | Type | Question | Correct answer |
|---|---|---|---|
| 1 | multiple-choice | "谢谢" means | Thank you |
| 2 | multiple-choice | "我叫..." means | My name is... |
| 3 | listening | Number dictation: play 七, learner picks it from 4 options | 七 |
| 4 | true-false | 妹妹 means "older sister" | false (妹妹 = younger sister) |
| 5 | fill-blank | 你___什么名字？ | 叫 |
| 6 | word-order | Arrange "Hello, my name is..." opener: 你好，我___ | 叫 (fill) then full sentence assembly |
| 7 | multiple-choice | 十 minus 三 equals | 七 |
| 8 | true-false | 对不起 means "you're welcome" | false (it means "sorry") |
| **Checkpoint video slot** | — | — | *Same fix: replace rickroll placeholder with a real full-unit recap.* |

This is not an exhaustive 100+-exercise rewrite — it's a fully worked, schema-accurate draft of what "good" looks like for all 6 lessons, with every sample question having an unambiguous correct answer (unlike the current broken `n___` fill-blank), sized to be extended by a content author to the same per-lesson exercise counts already live (15–20 per lesson) by following the same pattern.

---

## 5. Prioritized Code/Architecture Upgrades

Ordered roughly by (impact on actual language-learning quality) ÷ (effort). "Size" is a rough t-shirt estimate, not a committed estimate.

### P0 — Wire up the mistake-review feature that already exists (Small)
**Repos/files:** `daybook-app/lib/screens/learning/exercise_screen.dart` (`_submit()`, wrong-answer branch), `daybook-app/lib/providers/practice_provider.dart` (add a `recordMistake()` call); `daybook-web/src/pages/learning/Lesson.jsx` (wrong-answer branch); no backend change needed — `POST /api/learning/practice/mistakes` already exists and works.
**Why P0:** the backend, the DB table, the "Mistakes" screen, and the resolve-after-3-correct logic are *all already built*. This is purely "call the endpoint that already exists, at the moment an answer is marked wrong." Highest ratio of learner value to effort in this whole list.

### P1 — Fix the content-quality bugs found in §1.4 (Small, content-only)
**Repos/files:** whatever admin/CMS the `exercises`/`lessons` tables are edited through (not found in this audit — likely a separate admin panel or direct SQL); no app code changes needed.
**What:** audit all `fill-blank` exercises for the `n___`-style boundary bug found in `lesson-1-1-ex-13`; replace the two rickroll placeholder `video_url`s on `lesson-1-5`/`lesson-1-6` with real recap videos.

### P2 — Add a real spaced-repetition scheduler on top of `practice_mistakes` (Medium)
**Repos/files:** `erydu-api` — extend `practice_mistakes` (or add a sibling `review_schedule` table) with `next_review_at`/`interval_days`/`ease_factor`; update `routes/practiceRoutes.js`'s `/practice/mistakes` GET to order by due date instead of just `wrong_count DESC`; on both frontends, surface a "N words due for review today" nudge (daily-goal-widget pattern already exists — `daybook-app/lib/widgets/learning/daily_goal_widget.dart` — extend it or add a sibling).
**Why now, not P0:** it builds directly on P0's wiring, and a simple SM-2-style interval scheme is a well-known, boundable amount of backend logic — no new table relationships to design from scratch.

### P3 — Bring speaking practice into the core lesson flow (Medium–Large)
**Repos/files:** `erydu-api` — new exercise `type: 'speaking'` (or reuse `speaking_prompts`/`speaking_submissions` but key them to `lesson_id` instead of being a standalone feature); `daybook-app/lib/screens/learning/exercises/` (new `speaking.dart`, reusing the recording logic already proven in `speaking_prompt_screen.dart`); `daybook-web/src/pages/learning/Lesson.jsx` (new case in the exercise-type switch, reusing `SpeakingPrompt.jsx`'s `MediaRecorder` logic); scoring likely needs either a third-party pronunciation-assessment API or, as a cheaper v1, self-assessment ("did that sound right? yes/no") — a decision worth flagging to the product owner rather than presupposing here.
**This is the single biggest missing capability for actually teaching a spoken language** — every other gap on this list is a refinement; this one is a category of practice that's entirely absent from the graded curriculum today.

### P4 — Replace on-the-fly third-party TTS with stored, native-speaker audio (Medium, content+infra)
**Repos/files:** `erydu-api` (audio asset storage — there's already an `/api/uploads` static mount and a `multer` dependency in `package.json`, so the upload pipeline exists; this is about sourcing/recording real audio, then re-pointing each `exercises.audio_url` at the stored file instead of a `streamelements.com` URL built at read time); no frontend change needed since playback already treats `audio_url` as an opaque URL.
**Why:** removes a live external dependency every exercise's audio relies on, and single-voice robotic TTS is a real pedagogical weakness for pronunciation modeling — worth fixing before scaling content to 5 more courses.

### P5 — Use the `matching` exercise type that's already built but unused (Small, content-only)
**Repos/files:** none — `matching` is fully implemented in both `exercise_screen.dart` and `Lesson.jsx`. This is purely a content-authoring gap: write `matching`-type exercises (e.g., match hanzi to pinyin, or word to picture) for the existing lessons.

### P6 — Decide the fate of `type: 'story'` lessons vs. the standalone Stories feature (Small, decision + maybe content)
**Repos/files:** none required for the decision itself; if pursued, `erydu-api/routes/learningRoutes.js` (lessons already support `type='story'`) plus content authoring.
**Why it's here:** right now there are two unconnected "story" surfaces — the `lessons.type` enum value (unused) and a separate `stories` table / `StoryReader.jsx` / `story_reader_screen.dart` feature. Worth a product decision on whether story-type lessons should exist inside a unit's progression, reuse the standalone Stories content, or the enum value should simply be dropped.

### P7 — Content buildout for the 5 empty courses, using §4 as the authoring template (Large, content-only)
**Repos/files:** none — pure content authoring against the existing schema, once P1/P2 content-quality fixes are proven out on Chinese.
**Why last:** it's the most content-effort-heavy item and depends least on any code change; sequencing it after the quality/architecture fixes means new courses launch at the higher bar instead of repeating Chinese Basics' rough edges.

---

## Summary for the Approver

- **Delete candidates (2 rows, needs your yes/no):** `lessons.id='9'` and `units.id='3'` — both are unambiguous test debris under `chinese-basics`. See §3 for the exact verification queries to run first.
- **Nothing else was touched.** Chinese Units 1–4 (24 lessons, 100+ exercises) are real, graded content and were left exactly as found.
- **Biggest quick win:** wire the already-built mistake-review feature (P0) — it's dead on both platforms purely because nothing calls the existing `POST /learning/practice/mistakes` endpoint.
- **Biggest capability gap:** no spoken-practice exercise type inside the graded lesson flow at all (P3), despite the recording infrastructure already existing for a separate, disconnected "Speaking Prompts" feature.
