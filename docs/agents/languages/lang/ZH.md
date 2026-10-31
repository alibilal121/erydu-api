# Chinese (ZH, Mandarin)

**Status:** proposal. Read `ARCHITECTURE.md`, `QUALITY.md`, `AGENT-PROTOCOL.md` first.
**Standard:** HSK (CLEC, Ministry of Education of China; operated by Chinese Testing International, chinesetest.cn). Level labels HSK 1-6, later 7-9. CEFR link is approximate.
**Live course:** `chinese-basics` = HSK1 pilot, **HSK 2.0 Level 1 (150 words)**, 11 units / 44 lessons, ids `hsk1-uNN`, source of truth `scripts/data/hsk1.js` (with a count assertion; seed script `scripts/seed-hsk1.js`).
**Script:** simplified Chinese (owner confirms, D2).

## 1. Levels and the HSK version problem

| Level | CEFR (approx.) | Cumulative words, HSK 2.0 | Words per the 2021 national standard (GF0025-2021) | Words in the pasted table | Skills |
|---|---|---|---|---|---|
| HSK 1 | A1 | 150 | 500 | 300 | listening, reading |
| HSK 2 | A2 | 300 | 1,272 | 500 | listening, reading |
| HSK 3 | B1 | 600 | 2,245 | 1,000 | + writing |
| HSK 4 | B2 | 1,200 | 3,245 | 2,000 | + writing |
| HSK 5 | C1 | 2,500 | 4,316 | 4,000 | + writing |
| HSK 6 | C2 | 5,000 | 5,456 | 5,400 | + writing |
| HSK 7-9 | C2+ | none | 11,092 (levels 1-9 in total) | about 11,000 | one combined advanced test |

- The HSK 2.0 column is the long-established list the pilot uses (not re-verified this session). The GF0025-2021 column is reported by secondary sources and was not checked against the primary document. The third column is the other AI's claim; secondary sources say a later (2025) exam syllabus reduced the 3.0 numbers, and give conflicting launch dates. **All HSK 3.0 numbers are NOT VERIFIED.**
- **Rule:** no HSK 2+ syllabus WP starts until the owner has pinned the version (decision D2) and an agent has fetched the official word and grammar list from chinesetest.cn and recorded its URL, version and licence in `scripts/data/<course>.js` as the pilot did. The pilot's source (`scripts/data/hsk1.js`) currently points to a third-party GitHub copy of the old list; the HSK1 mapping WP (`WP-ZH-H1-MAP`) must replace or confirm it.
- Speaking for HSK 1-6 is assessed in a separate oral test (HSKK); not verified here.

## 2. Script, sound, register

- Pinyin with tone marks and a toggle; tone practice is a core skill (tone listening exercises from unit 1).
- Characters appear in HSK order; each lesson shows character, pinyin, meaning and audio. Stroke order is optional content; the player has **no writing input**, so writing is not tested (record as gap).
- Measure words are taught with the noun from the first unit that uses them.
- Speech locale: `zh-CN`. Audio: Mandarin, standard accent.

## 3. Common difficulties

| For Arabic speakers | For English speakers |
|---|---|
| tones; aspirated vs unaspirated consonants (p/b); retroflex sounds (zh, ch, sh) | tones; characters |
| no inflection in Chinese (an advantage); aspect particles (了, 过, 着) have no Arabic equivalent | measure words; topic-comment word order |
| reading direction and visual complexity of characters | homophones; aspect instead of tense |

## 4. HSK1 (A1): the existing pilot, 11 units (keep ids; do not reorder)

| # | English title | Arabic title | Target title | Grammar focus (from the pilot) |
|---|---|---|---|---|
| 1 | Greetings and Courtesy | التحيات والمجاملات | 问候与礼貌 | 吗 (yes/no question); 呢 (and you?) |
| 2 | People and Names | الأشخاص والأسماء | 人物与名字 | 是; 的 (possession); 什么 / 谁 |
| 3 | School and Friends | المدرسة والأصدقاء | 学校与朋友 | verb + object order |
| 4 | Numbers and Age | الأرقام والعمر | 数字与年龄 | number + measure word + noun; 几 / 多少 |
| 5 | Family and Home | العائلة والبيت | 家庭与家 | 有 / 没有; 都; 和 |
| 6 | Time and Dates | الوقت والتواريخ | 时间与日期 | time words before the verb |
| 7 | Food and Shopping | الطعام والتسوق | 饮食与购物 | 多少钱; 本 |
| 8 | Places and Positions | الأماكن والمواقع | 地点与位置 | 在 + place |
| 9 | Getting Around and Daily Life | التنقل والحياة اليومية | 出行与日常生活 | 坐 + vehicle; 去 / 来 / 回 |
| 10 | Describing and Weather | الوصف والطقس | 描述与天气 | 很 + adjective; 太…了 |
| 11 | Likes, Wants and Abilities | ما أحب وما أريد وما أستطيع | 喜欢、想要与能力 | 会 vs 能; 了 |

Titles in this table are for the unit level only. The mapping WP (`WP-ZH-H1-MAP`) supplies Arabic and target titles for all 44 lessons and Arabic support text for the 150 words. English titles in the table are the pilot's English titles (the pilot already stores English in `title`, which is the target rule).

## 5. Grammar sequence by unit for the next levels (PROPOSAL; check against the pinned HSK list)

Unit themes follow the A2 and B1 spines (`ARCHITECTURE.md` section 12). HSK 4 follows the B2 spine.

| # | HSK 2 | HSK 3 | HSK 4 |
|---|---|---|---|
| 1 | 了 for completed action; 过 for experience | 把 sentences | 被 passive in depth |
| 2 | 比 comparisons; 没有 comparison | resultative complements (好, 完, 到, 见) | 即使…也; 无论…都 |
| 3 | 会 / 能 / 可以 | 得 degree complement | 对…来说; 关于 |
| 4 | 给 / 对 + person; 请 | 一下; 着 | 并; 却 |
| 5 | 先…再…; 然后 | 越来越; 一…就… | 既…又…; 不但…而且… |
| 6 | 离 / 从 / 到 (distance, time) | 虽然…但是… | 尽管…还是 |
| 7 | 觉得 / 应该 for opinion and advice | 如果…就… | 否则; 要不然 |
| 8 | 一边…一边… | 除了…以外 | 与其…不如 |
| 9 | 正在 / 在 for ongoing; 要…了 | 刚 / 才 / 就 | 之 patterns; formal connectors |
| 10 | 想 / 打算 / 准备 for plans | 连…也 | rhetorical questions |
| 11 | 因为…所以…; 还是 / 或者 | directional complements (上来, 下去) | 把 / 被 with complements |
| 12 | integration | integration | capstone: report and debate |

## 6. HSK 5-9

HSK 5 and 6 (C1 / C2) and HSK 7-9 are built only after HSK 4 and reviewer capacity exist. The syllabus WP follows the pinned official list and adds formal writing, idioms (成语), reading of longer texts and translation tasks.

## 7. Skeleton references

Official HSK list and outline (chinesetest.cn); *HSK Standard Course* series (BLCUP); see the studio audit's books register (Z1-Z3). Use tables of contents only.

## 8. Speech locale and audio

`metadata.lang`: `zh-CN`. Audio per word and sentence, tones clearly audible; slow and normal versions in HSK 1-2; two voices.

## 9. Open decisions

D2 (HSK version, script); D8 (keep 11 units or normalize); D9 (audio); whether to add a character-writing input to the player (engineering, not scheduled).

### Live Level 2 update — 2026-10-15

- Course `chinese-hsk2`: 2/12 planned units published; 8 lessons and 96 exercises.
- Each released unit has a bilingual guidebook, normal/slow primary recordings and a fixed two-person story cast. Additional complete lesson voice packs remain deferred.
- This supersedes earlier pilot/proposal availability statements above. The original frameworks and source limitations still apply.
- Automated structural, answer-grading and audio-file checks passed. Independent language/level review, native Arabic review, human pronunciation review and a full signed-in device walkthrough remain pending. Planned coverage is not a certification of proficiency.
- Remaining unpublished units: 3–12. See `docs/agents/reports/school-lesson-author/WP-ALL-LEVEL2-20261015/level2-curriculum-plan.json`.
