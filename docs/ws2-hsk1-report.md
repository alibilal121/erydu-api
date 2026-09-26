# WS2 — HSK1 Pilot: Report

**Status:** Built on branches; **nothing has been run against production.** The seed, migration and translation keys are waiting for sign-off (see §5).
**Decisions applied:** restructure `chinese-basics` in place (not a new course), HSK 2.0 Level 1, on-device speech grading.

---

## 1. What was built

| Repo / branch | What |
|---|---|
| `erydu-api` `feat/hsk1-pilot` | `services/srs/scheduler.js`: SM-2 maths shared with school (school SRS refactored onto it; same numbers). Migration `012_vocab_review_schedules.sql`. `/api/learning/review` (`count`, `due`, `POST /:vocabId`). Lesson completion queues the lesson's words; a recorded mistake makes them due now. `scripts/seed-hsk1.js` + `scripts/data/hsk1.js`. `scripts/add-i18n-platform-refactor.js`. Jest tests (13). |
| `daybook-web` `feat/hsk1-pilot` | `MatchingExercise` (the web had no matching renderer). `SpeakExercise` (Web Speech API, zh-CN). Lessons now record mistakes. Word review page + due badge on the course page. |
| `daybook-app` `feat/hsk1-pilot` | `SpeakExercise` (`speech_to_text`; iOS/Android permissions added). `Exercise.metadata`. Lessons record mistakes. The Play/Slow audio button now actually plays (it was a TODO). Word review screen + course-page entry. Dart test for speech matching. |

## 2. The content (`chinese-basics` → HSK1)

- **150 words**, asserted equal to the published HSK 2.0 Level 1 list (source pinned in `scripts/data/hsk1.js`). Every word is taught exactly once; every grammar sentence only uses words already taught. The script refuses to run if either rule breaks.
- **11 units, 44 lessons** (33 teaching + 11 checkpoints), **713 exercises**:
  - multiple-choice 367, listening 83, matching 72, true/false 33, word-order 70, speak 88
- Every exercise has `metadata.vocab_ids`, which is what feeds the review queue.
- Speaking drills skip bare particles (的, 吗, 了…); checkpoints speak whole sentences.

| # | Unit | Lessons | Words | Words taught |
|---|---|---|---|---|
| 1 | Greetings & Courtesy | 3 + checkpoint | 12 | 你 好 再见 请 谢谢 不客气 对不起 没关系 吗 呢 不 喂 |
| 2 | People & Names | 3 + checkpoint | 13 | 我 我们 他 她 人 是 的 叫 什么 名字 谁 先生 小姐 |
| 3 | School & Friends | 3 + checkpoint | 14 | 老师 学生 同学 学校 朋友 认识 中国 北京 学习 汉语 字 写 读 书 |
| 4 | Numbers & Age | 3 + checkpoint | 15 | 一 二 三 四 五 六 七 八 九 十 零 几 多少 个 岁 |
| 5 | Family & Home | 3 + checkpoint | 16 | 爸爸 妈妈 儿子 女儿 和 家 住 有 没 狗 猫 都 桌子 椅子 电脑 电视 |
| 6 | Time & Dates | 3 + checkpoint | 14 | 今天 明天 昨天 现在 时候 年 月 日 星期 点 分钟 上午 中午 下午 |
| 7 | Food & Shopping | 3 + checkpoint | 16 | 吃 喝 米饭 菜 水 茶 水果 苹果 杯子 饭馆 买 钱 块 本 些 东西 |
| 8 | Places & Positions | 3 + checkpoint | 12 | 这 那 哪 在 里 上 下 前面 后面 商店 医院 医生 |
| 9 | Getting Around & Daily Life | 4 + checkpoint | 17 | 去 来 回 坐 开 飞机 出租车 火车站 睡觉 打电话 看 看见 听 说话 做 工作 电影 |
| 10 | Describing & Weather | 3 + checkpoint | 12 | 大 小 多 少 很 冷 热 天气 下雨 太 漂亮 高兴 |
| 11 | Likes, Wants & Abilities | 2 + checkpoint | 9 | 爱 喜欢 想 衣服 会 能 怎么 怎么样 了 |

Correction to the earlier plan table: 你们 and 他们 are **not** HSK 2.0 Level 1 words. The final list above is the checked one.

## 3. Existing learners (the restructure)

Run as a dry run, the seed prints every affected row. With `--apply` it does all of the following in one transaction:
- Upserts the HSK1 vocabulary, units, lessons and exercises.
- Rewrites each learner's `learning_progress.completed_lessons`: old Chinese lessons map to the HSK1 lessons that cover the same words (`OLD_LESSON_MAP`, e.g. old "Greetings" → HSK1 1.1 + 1.2). Checkpoints are never granted by mapping. XP, streaks, achievements and `learning_events` history are untouched.
- Deletes the old units, lessons and exercises, plus their `lesson_attempts`, `legendary_progress` and open `practice_mistakes`, and any `chinese-basics` vocabulary that isn't HSK1.

Mapping and validation are unit-tested (`__tests__/seedHsk1.test.js`).

## 4. What worked / what didn't

**Worked**
- **The existing schema was enough.** `metadata` carries `vocab_ids`/`pinyin`/`lang`, matching uses flat `options` pairs, and the only new value is `type: 'speak'`. No columns were added to content tables.
- **One SRS engine for both features.** The school scheduler's maths was extracted rather than duplicated. This is the WS1 "shared core, feature-specific rules" pattern in practice.
- **Content as validated data.** Writing the course as data (`scripts/data/hsk1.js`) with hard checks (exact word set, no word used before it's taught) caught three mistakes in my own first draft before anything touched a database.

**Didn't / open issues**
- **Listening and TTS audio still use a third-party TTS URL** (streamelements). The seed has a single `audioFor()` helper, so swapping in recorded native audio later is a data-only change (P4).
- **Speech recognition is best-effort.** Single syllables and tones aren't judged. It checks the characters recognised, not tone accuracy. Firefox has no Web Speech API, so the exercise falls back to "skip, no penalty".
- **Found on the way (not caused by the pilot):**
  - Neither app posted lesson mistakes to `/practice/mistakes` on `main` (the brief said P0 was done). Both branches now do.
  - On the web at phone width, the tab bar covered the lesson's Check button. Fixed on `feat/nav-cleanup`.
- **Not verified here:**
  - Live data (the network policy blocks `realtime.erydu.com`).
  - A real MySQL run of migration 012 and the seed (no DB in this environment).
  - The Flutter UI on a device (analyzer + tests only).

## 5. Template for the next language

1. Create `scripts/data/<course>.js` with `CANONICAL` (the official list, with a pinned source), a `W` table (reading + meaning), `UNITS` (topic → lessons → words, plus grammar sentences), and `OLD_LESSON_MAP` if the course already has learners.
2. Copy `seed-hsk1.js`, changing `COURSE_ID`, the id prefix and `audioFor()` (voice/locale). The builders and validation are language-agnostic apart from the Chinese punctuation in speech matching.
3. Run `--print` until it validates, then a dry run against production, then get sign-off on its output, then `--apply`.
4. Speech: set `metadata.lang` (e.g. `es-ES`, `ar-SA`). Both apps already pass it to the recogniser.
