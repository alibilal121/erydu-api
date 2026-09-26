# WS2 — HSK1 Pilot (Chinese): Audit + Sub-plan

**Status:** Decided and built — see `docs/ws2-hsk1-report.md`. Decisions: D1 → **restructure `chinese-basics`** (not a new course); D2 HSK 2.0 L1; D3 on-device speech grading; D4/D5 out of scope. The §3 table below was the draft; the final word assignment is in the report.
**Audited:** `erydu-api` `e2e1873`, `daybook-web` `0c04b76`, `daybook-app` `72d4b20` (2026-09-26).
**Caveat:** live data (`GET /api/learning/...`) was **not** re-checked, because this session's network policy blocks `realtime.erydu.com`. The current Chinese content below comes from the seed scripts (`scripts/seed-chinese-unit-1.js`, `seed-unit-2..4.js`). It should be confirmed against live data before the seed is run.

---

## 1. What exists today (verified in code)

| Area | Finding |
|---|---|
| **Chinese content** | `chinese-basics`, 4 units (Unit 4 = "Food & Drinks"), 6 lessons in Unit 1, exercise types: multiple-choice, listening, fill-blank, true-false, word-order. Vocabulary includes **non-HSK1 items** (请多关照, 晚安, 早上好), so the course isn't aligned to any syllabus. |
| **Audio** | Live third-party TTS URLs (`api.streamelements.com … voice=Zhiyu`) built at seed time. Placeholder picsum images. |
| **SRS** | Language side: none. `practice_mistakes` is a flat mistake list (`practiceRoutes.js` L50–135). **School already has a working SRS:** `services/school/srsService.js` (SM-2-style ease/interval, 180-day cap) on `school_review_schedules`, keyed by `skill_id` and gated on school mastery. |
| **`matching`** | **Flutter:** rendered (`exercise_screen.dart` L395 → `exercises/matching.dart`). Format: `options` is a flat array `[left1, right1, left2, right2, …]`, which fits the existing schema. **Web:** `pages/learning/Lesson.jsx` has **no** matching branch; it only exists in the school block renderer. *Correction to the brief: it isn't built on both platforms.* |
| **Speaking** | Only the standalone Speaking Prompts feature (`speakingRoutes.js`), with **manual admin grading** (`adminSpeakingRoutes.js` awards XP). No speech-to-text on either platform: Flutter has `record` but no STT package, and the web has no Web Speech API use. Nothing speaking-related is in the graded lesson flow. |
| **Exercise ↔ vocabulary link** | None. `exercises.metadata` (JSON) exists and can carry `{"vocab_ids": [...]}` with no schema change. |

## 2. Decisions needed from you

**D1. Where HSK1 lives. Recommendation: a new course `chinese-hsk1`**, rather than restructuring `chinese-basics`.
- Existing learners' progress is stored as lesson-ID arrays in `learning_progress.completed_lessons`. Restructuring `chinese-basics` would orphan or shift their progress.
- A new course can be built and tested unpublished (`is_published = 0`) and switched on when ready.
- `chinese-basics` can later be unpublished or kept as "Chinese — Conversation Basics". That's your call once the pilot is judged.

**D2. Which HSK standard. Recommendation: HSK 2.0 Level 1 (150 words)**, matching the brief's "~150 words". The 2021 HSK 3.0 standard's Level 1 is ~500 words, a much bigger build. HSK 2.0 is still the list most learners and textbooks mean by "HSK1".

**D3. Speaking in lessons. Recommendation: a new exercise `type: 'speak'`** (the only new type in this pilot), graded **on-device**:
- Flutter uses the `speech_to_text` package with locale `zh-CN`.
- The web uses the browser Web Speech API (`zh-CN`; supported in Chrome, Edge and Safari).
- The transcript is compared to `correct_answer` (hanzi) after stripping punctuation and spaces.
- If the device or browser has no STT or no mic permission, the exercise shows a "skip — no penalty" button, so no one gets stuck.
- Alternative: server-side transcription through the configured AI provider. It's more accurate but adds per-use cost and an API key. Not recommended for the pilot.

**D4. Audio (P4). Recommendation: out of scope for this pilot.** Keep TTS URLs, but make them a single helper so swapping in stored native recordings later is a data-only change. Sourcing native recordings is a content/budget decision.

**D5. `story` lessons (P6). Recommendation: out of scope.** No HSK1 lesson needs it.

## 3. Proposed HSK1 structure (content from the published HSK 2.0 Level 1 list)

About 10 topic units, each with 3–4 teaching lessons plus 1 checkpoint. All 150 words are covered exactly once as "new" words, and the 12 HSK1 grammar points are placed where they first appear. The unit/lesson IDs follow `hsk1-u{n}-l{m}`.

| Unit | Topic | Example words (indicative; final assignment verified against the official list in the seed) | Grammar focus |
|---|---|---|---|
| 1 | Greetings & courtesy | 你好, 再见, 谢谢, 不客气, 对不起, 没关系, 请 | 吗 questions |
| 2 | People & pronouns | 我, 你, 他, 她, 我们, 你们, 他们, 人, 先生, 小姐 | 是 sentences, 的 possession |
| 3 | Names & nationality | 叫, 什么, 名字, 中国, 北京, 汉语, 认识, 朋友 | 什么/谁 question words |
| 4 | Numbers & age | 一…十, 几, 多少, 岁, 个, 本, 块 | measure words |
| 5 | Family & home | 爸爸, 妈妈, 儿子, 女儿, 家, 住, 狗, 猫 | 有/没有 |
| 6 | Time & dates | 年, 月, 号, 星期, 今天, 明天, 昨天, 现在, 点, 分钟, 上午, 中午, 下午 | time before verb |
| 7 | Food & drink | 吃, 喝, 米饭, 菜, 水果, 苹果, 茶, 杯子, 水, 饭馆 | 想 + verb |
| 8 | Places & directions | 学校, 医院, 商店, 火车站, 飞机, 出租车, 这儿, 那儿, 哪儿, 里, 上, 下, 前面, 后面 | 在 location |
| 9 | Daily activities | 看, 听, 说, 读, 写, 学习, 工作, 睡觉, 打电话, 开, 坐, 买, 做, 去, 来, 回 | 了 completion, 会/能 |
| 10 | Descriptions & weather | 大, 小, 多, 少, 冷, 热, 高兴, 漂亮, 很, 太, 天气, 下雨 | 很 + adj, 太…了 |

The full word-to-lesson mapping is produced as data in the seed script and cross-checked against the published list, with a count assertion (=150) in the script.

**Per lesson (existing schema only):** 8–12 exercises mixing multiple-choice (hanzi→meaning), listening, `matching` (hanzi↔pinyin, hanzi↔meaning; flat `options` pairs), word-order (grammar point), fill-blank, and 1–2 `speak` exercises. Each exercise gets `metadata.vocab_ids`.

## 4. Spaced repetition design

- **Shared math:** extract the pure interval/ease calculation from `services/school/srsService.js` into `services/srs/scheduler.js`. School calls it unchanged, so its behavior stays identical.
- **New table (migration `012_vocab_review_schedules.sql`):** `vocab_review_schedules(user_id, vocab_id, course_id, due_at, interval_days, ease_factor, repetitions, lapses, last_review_at)`, unique on `(user_id, vocab_id)`.
- **How words enter the schedule:**
  - When a lesson completes, its `vocab_ids` are scheduled for review the next day.
  - A wrong answer on an exercise (already recorded in `practice_mistakes`) makes the word due now.
- **API:**
  - `GET /learning/review/due?courseId=` returns the due words, with review exercises generated from the vocab row (meaning MC, listening, matching batches).
  - `POST /learning/review/:vocabId { correct }` reschedules the word and awards XP via `RewardsConfig('review_correct')` through Economy.
- **Frontends:** a "Review (N due)" entry on the HSK1 course page and on Practice, on both apps, 1:1.

## 5. Branches and deliverables (after sign-off)
`feat/hsk1-pilot` in erydu-api, daybook-app and daybook-web:
- migration + scheduler + review routes
- `scripts/seed-hsk1.js`: idempotent, with `--dry-run` printing every row. **It is not run against production until you approve the exact rows.**
- web matching renderer
- `speak` renderer on both apps
- review screens
- `docs/ws2-hsk1-report.md`: what worked, and the template for other languages
