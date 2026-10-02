# Course architecture: levels, units, lessons, titles

**Status:** proposal for owner approval. Docs only. Applies to all nine languages.
Read `STANDARDS-REGISTER.md` first (which standard each language follows), then this file, then `QUALITY.md`, `AGENT-PROTOCOL.md`, `WORK-PACKAGES.md`, and the file for your language in `lang/`.

## 1. Terms

| Term | Meaning in Daybook |
|---|---|
| **Language** | One of ES, ZH, TR, EN, AR, FR, DE, JA, KO (see register). |
| **Level** | One framework level (A1, HSK 1, N5, TOPIK 1...). Stored as **one course row** per language and level. |
| **Unit** | A theme inside a level. Default 12 per level. |
| **Lesson** | One session of about 5-8 minutes. Default 4 per unit: three teaching lessons and one checkpoint. |
| **Exercise** | One question or task. Default 10-12 per lesson. |
| **Vocabulary item** | A word or chunk with translation, pronunciation, example and audio. |
| **Guidebook** | One grammar and phrase page per unit. |
| **Support language** | The language that explains: English (base) and Arabic. The learner studies the **target language**. |
| **Work package (WP)** | One claimable job, see `AGENT-PROTOCOL.md`. |

## 2. Size rule

- Default: **12 units x 4 lessons = 48 lessons per level**, 10-12 exercises per lesson.
- A syllabus WP may propose another size (units 10-16, lessons per unit 4-6) **only with a written reason** that an official list requires it (for example HSK 3+ word counts, kana and kanji staging). The owner approves any exception.
- Existing courses keep their size until a migration plan is approved: Chinese HSK1 is 11 units / 44 lessons, English is 10 units / 90 lessons.

## 3. IDs

| Thing | Pattern | Example |
|---|---|---|
| Course (new) | `<language>-<level>` lowercase | `spanish-a2`, `french-a1`, `japanese-n5` |
| Course (legacy, never renamed) | as is | `spanish-explorer` (Spanish A1), `chinese-basics` (HSK1), `english-essentials`, `arabic-foundations`, `turkish-journey` |
| Prefix for child ids | 3-letter language code + level | `spa-a1`, `fra-a1`, `jpn-n5`, `kor-t1`, `zho-h2`, `deu-a1`, `tur-a1`, `ara-a1`, `eng-a1` |
| Unit | `<prefix>-uNN` | `spa-a1-u03` |
| Lesson | `<prefix>-uNN-lNN` | `spa-a1-u03-l02` |
| Exercise | `<lesson id>-exNN` | `spa-a1-u03-l02-ex07` |
| Vocabulary | `<prefix>-vNNNN` | `spa-a1-v0112` |
| Guidebook | `<prefix>-uNN-gb` | `spa-a1-u03-gb` |

Rules: ids never change once learner progress exists. Never reuse an id. HSK1 keeps its existing `hsk1-uNN` ids.

## 4. Title and text contract (English, Arabic, target language)

The platform shows the Arabic text when the app asks for Arabic, otherwise the base text. Today the API supports only `en` and `ar`; any other `lang` falls back to English.

| Field on course / unit / lesson | Holds | Today in the database |
|---|---|---|
| `title` / `name`, `description` | **English** (the base language) | exists |
| `title_ar` / `name_ar`, `description_ar` | **Arabic** | exists (empty for Spanish A1 units and lessons) |
| `title_target` / `name_target` | the title **in the language being studied** | **does not exist yet** (engineering WP ENG-01) |

**Target rule:** the base `title` is always English, the Arabic title is always filled, and the target-language title is always provided. The app then shows the title in the interface language and, in small text underneath, the target-language title when they differ.

**Today's inconsistency (known, to be fixed by ENG-01 and data work):** the Spanish A1 draft stores Spanish in `title` and English in `description`; the Chinese HSK1 pilot stores English in `title`. New drafts must follow the target rule above. For Spanish A1, the repair WP moves the Spanish title into `title_target` once the column exists.

**Data files carry all three titles from day one**, even though the database cannot store `title_target` yet, so nothing has to be written twice:

```json
{ "id": "spa-a1-u01", "title": "Hello and Nice to Meet You",
  "title_ar": "مرحبًا وتشرفنا", "title_target": "Hola y mucho gusto",
  "description": "Greetings, introductions, courtesy, and choosing tú or usted.",
  "description_ar": "التحيات والتعارف والتأدب واختيار «tú» أو «usted».",
  "titles_extra": {} }
```

`titles_extra` is reserved for more interface languages later (for example `{"fr": "...", "tr": "..."}`). Leave it empty now; the API does not read it.

**Arabic text rules:** Modern Standard Arabic; short and natural; Western digits (0-9) everywhere unless the owner decides otherwise; target-language words inside Arabic sentences stay in their own script and are wrapped as separate directional runs; no machine-translation output without review by `school-arabic-localizer` or a person; diacritics only where the reading would otherwise be ambiguous (and always in A1 vocabulary of Arabic as a target language).

## 5. What every unit must contain

1. Titles in English, Arabic and target language (section 4) and a one-sentence description in English and Arabic.
2. **3-5 can-do outcomes** in plain words, each testable in the checkpoint (example: "I can ask for the price and say if it is too expensive").
3. **Four lessons** with the roles in section 6.
4. **One guidebook** (section 9).
5. **A vocabulary list** with the unit's new items (section 8). Items per unit: about 24-40.
6. A **checkpoint** (lesson 4) covering every can-do outcome.
7. **Audio** for every target-language word and sentence the learner hears or says (section 10).
8. **Review links**: every exercise that tests a vocabulary item carries `metadata.vocab_ids`, so the review system schedules it.
9. **Cultural or pragmatic note** (one short paragraph in the guidebook): register, politeness, or a cultural fact that the unit needs.
10. A **unit sign-off record** (who reviewed language, level, Arabic, platform; see `QUALITY.md`).

## 6. What every lesson must contain

| Role | Lesson | New material | Typical content |
|---|---|---|---|
| L1 Discover | introduces | 6-10 new items + 1 grammar or function focus | short explanation (2-4 sentences), recognition and listening exercises |
| L2 Practice | controlled practice | recycles L1 + 2-4 new items | fill-blank with word bank, word-order, match |
| L3 Use | guided production | recycles L1-L2, no more than 3 new items | short dialogue, speaking prompts, mini task |
| L4 Checkpoint | mixed review | none | 12 items across the whole unit (see section 7) |

Every lesson record contains: a title (three languages), a one-line objective ("You will learn to..."), the short explanation in English and Arabic, **10-12 exercises**, `xp_reward`, `estimated_time` (5-8 minutes), and a list of which earlier items it reviews (at least two retrieval items from earlier lessons).

**Explanation rule (Chemistry style):** teach in small bites, then practise at once. Three or four sentences, one example set with audio, then exercises. Do not write a lecture. While the language lesson player has no inline explanation blocks, the explanation lives in the lesson description plus the first exercise's instruction, and in the unit guidebook (gap F06 in the studio audit; engineering WP ENG-05).

## 7. Exercises

**Types allowed in a course released for web and the Flutter app** (the app plays only these): `multiple-choice`, `listening`, `fill-blank`, `true-false`, `word-order`, `match`, `speaking`, `clip`. The six web-only games (`unscramble`, `sentence-builder`, `word-guess`, `word-search`, `crossword`, `spin-wheel`) are **not used** until the app plays them (ENG-06) or the owner grants a written exception.

**Mix for a teaching lesson (10 core items, up to 12):**

| Count | Type | Purpose |
|---|---|---|
| 2 | multiple-choice | recognition of meaning or form |
| 2 | listening | hear and choose; audio always present |
| 2 | fill-blank (with word bank) | controlled production |
| 1 | word-order | sentence construction (tiles are exactly the answer's words) |
| 1 | match | pairs of 4-6 |
| 1 | true-false | balanced across the unit (not mostly "true") |
| 1 | speaking | target phrase with the correct speech locale |
| 0-2 | clip | only with a licensed Hear-it clip; otherwise one more recognition or production item |

Of these, **at least two are retrieval items** from earlier lessons.

**Checkpoint (12 items):** 2 recognition, 2 listening, 2 controlled production, 1 speaking, 1 word-order, 1 match, 1 clip or extra production, 1 mixed retrieval from earlier units, 1 transfer task (new sentence using unit patterns).

**Every exercise record has:** id, type, question, options (where the type needs them), `correct_answer`, hint (never contains the answer), `difficulty` (1-3), `xp_reward`, `order_number`, and `metadata`:

```json
{ "vocab_ids": ["spa-a1-v0112"], "lang": "es-ES", "skill": "listening",
  "can_do": "spa-a1-u03-cd2", "source": "new",
  "ar": { "question": "اختر الترجمة الصحيحة", "hint": "فكّر في الفعل", "feedback": "أحسنت!" } }
```

- `lang` is the speech and audio locale (see each language file). A missing locale makes speaking fall back to Chinese (zh-CN): every speaking exercise must set it.
- `ar` holds the Arabic support text for the exercise. The API and apps do not read it yet (engineering WP ENG-02); drafts carry it now.
- Answer rules (checked by `scripts/audit-course-draft.js`, rules R1-R10): the answer is among the options; no duplicate options; word-order tiles equal the answer's words; match has pairs; listening has audio; hint does not contain the answer; 10-12 per lesson; app-playable types only; balanced true/false; no repeated filler hints.

## 8. Vocabulary items

Fields: id, word (target language), `translation` (English), `translation_ar` (Arabic; column to be added, ENG-02), pronunciation (pinyin, romaji, romanization, IPA or none as the language needs), part of speech, gender (where the language has it), example sentence + English + Arabic translation, audio, tags (unit, theme, frequency band, source list name and level), order.

Targets (**Daybook internal numbers, not official**): core items taught per level, counting only items introduced in teaching lessons:

| Level | Teaching lessons | New items per lesson | Core items per level | Cumulative core | Cumulative receptive goal (with vocabulary packs and stories) |
|---|---|---|---|---|---|
| Beginner (A1 / HSK1 / N5 / TOPIK 1) | 36 | 8-10 | 290-360 | about 330 | about 600 |
| Elementary (A2 / HSK2 / N4 / TOPIK 2) | 36 | 9-11 | 320-400 | about 700 | about 1,200 |
| Intermediate (B1 / HSK3 / N3 / TOPIK 3) | 36 | 10-12 | 360-430 | about 1,100 | about 2,500 |
| Upper intermediate (B2 / HSK4 / N2 / TOPIK 4) | 36 | 11-13 | 400-470 | about 1,550 | about 4,500 |
| Advanced (C1 / HSK5 / N1 / TOPIK 5) and C2 | set by the syllabus WP | | | | |

Where an official list exists (HSK, Cambridge EVP levels, PCIC lexicon), every item records its list level. Items from outside the list are marked `source: "daybook"`.

## 9. Guidebook (one per unit)

Written by us, never copied. Parts: (1) **Grammar notes**, max 5, each a rule in one sentence, 2-3 examples with Arabic and English translation, and one common-mistake line (for Arabic and English speakers); (2) **Key phrases** (8-12 with audio); (3) **Tips**: pronunciation, register, culture; (4) **Contrast box**: where this language differs from Arabic or English in a way that causes errors. Arabic columns for guidebooks are an engineering WP (ENG-02); drafts carry `grammar_notes_ar`, `key_phrases_ar`, `tips_ar` now.

## 10. Audio

- Every target-language word, phrase and dialogue line the learner hears or says has audio. Listening exercises always have `audio_url`.
- Licensed commercial TTS or recorded voices only. **No unofficial endpoints** (for example the Google Translate sound endpoint named in the Spanish A1 plan); the owner chooses the provider and budget (decision D9).
- Format: MP3 or OGG, mono, at most 128 kbps, loudness-normalized, no clipping, no more than 1 second of leading silence.
- A1-A2: normal and slow versions for dialogue lines; at least two different voices across a level.
- Naming: `audio/<course prefix>/<exercise or vocab id>.mp3`.
- **Provenance manifest** per level (`audio-manifest.json`): file, text, language, voice/provider, licence, date, cost, reviewer. A file without a manifest row cannot ship.

## 11. Script and direction rules

| Language group | Rule |
|---|---|
| Chinese | Simplified by default (owner confirms, D2). Show pinyin with tone marks (toggle); characters introduced in HSK order; measure words taught with nouns. |
| Japanese | Hiragana and katakana before kanji; furigana on all kanji below N3; kanji staged against the estimated per-level counts; romaji only as a temporary aid. |
| Korean | Hangul before anything else; romanization as an aid only; syllable blocks and final consonants (batchim) get dedicated practice. |
| Arabic | Right-to-left layout; letters in four forms; short vowels (harakat) shown through A2, then reduced; Modern Standard first (D5); word-order and match tiles must work right to left. |
| Turkish | Special letters (c-cedilla, g-breve, dotted/dotless i, o/u-umlaut, s-cedilla) never replaced by ASCII; suffix chains shown with highlighted segments. |
| French, Spanish, German | Accents, ñ, umlauts, ß required in answers; design typed answers so a missing accent is a hint, not a hidden trap, until the grading normalization WP lands (ENG-08); prefer options and tiles in A1. |

Mixed-direction text (Arabic interface with target-language words) must keep each run's own direction (use `dir="auto"` or isolation marks), so punctuation does not jump.

## 12. Theme spine (shared by CEFR-style languages)

Units use this default sequence so that a learner moving between languages recognises the structure. **A language file may change a theme only with a written reason.** The Spanish A1 draft already follows the A1 spine.

### A1 (Beginner)

| # | English title | Arabic title |
|---|---|---|
| 1 | Hello and Nice to Meet You | مرحبًا وتشرفنا |
| 2 | Personal Information | المعلومات الشخصية |
| 3 | Family and People | العائلة والأشخاص |
| 4 | Daily Life | الحياة اليومية |
| 5 | My Home | بيتي |
| 6 | Food and Café | الطعام والمقهى |
| 7 | The City and Directions | المدينة والاتجاهات |
| 8 | Shopping and Clothes | التسوق والملابس |
| 9 | Free Time and Plans | وقت الفراغ والخطط |
| 10 | Health and Needs | الصحة والاحتياجات |
| 11 | Travel and Real Situations | السفر والمواقف الحقيقية |
| 12 | A1 Review and Real-Life Tasks | مراجعة A1 والمهام الحياتية |

### A2 (Elementary)

| # | English title | Arabic title |
|---|---|---|
| 1 | My Life and Experiences | حياتي وتجاربي |
| 2 | Home and Neighborhood | البيت والحي |
| 3 | Work and Study | العمل والدراسة |
| 4 | Services and Appointments | الخدمات والمواعيد |
| 5 | Food, Cooking and Habits | الطعام والطبخ والعادات |
| 6 | Travel and Holidays | السفر والعطلات |
| 7 | Health and Body | الصحة والجسم |
| 8 | Leisure and Culture | الترفيه والثقافة |
| 9 | Yesterday and Before | الأمس وما قبله |
| 10 | Tomorrow and Plans | الغد والخطط |
| 11 | Opinions and Choices | الآراء والاختيارات |
| 12 | Everyday Independence | الاعتماد على النفس في الحياة اليومية |

### B1 (Intermediate)

| # | English title | Arabic title |
|---|---|---|
| 1 | Experiences and Life Changes | التجارب وتحولات الحياة |
| 2 | Work and Careers | العمل والمسيرة المهنية |
| 3 | Education and Learning | التعليم والتعلّم |
| 4 | Technology and Media | التقنية والإعلام |
| 5 | Health and Lifestyle | الصحة وأسلوب الحياة |
| 6 | Travel Problems and Solutions | مشكلات السفر وحلولها |
| 7 | Environment and Nature | البيئة والطبيعة |
| 8 | Society and Community | المجتمع والحياة المشتركة |
| 9 | Culture, Traditions and Festivals | الثقافة والتقاليد والمناسبات |
| 10 | Opinions and Discussion | الآراء والنقاش |
| 11 | Plans, Hopes and Hypotheses | الخطط والآمال والافتراضات |
| 12 | Mini Projects | مشاريع صغيرة |

### B2 (Upper intermediate)

| # | English title | Arabic title |
|---|---|---|
| 1 | Current Affairs and News | الأحداث الجارية والأخبار |
| 2 | Business and Economy | الأعمال والاقتصاد |
| 3 | Science and Technology | العلوم والتكنولوجيا |
| 4 | Health and Well-being | الصحة والعافية |
| 5 | Environment and Sustainability | البيئة والاستدامة |
| 6 | Law, Rights and Civic Life | القانون والحقوق والحياة المدنية |
| 7 | Media and Influence | الإعلام والتأثير |
| 8 | Arts, Literature and Film | الفنون والأدب والسينما |
| 9 | History and Identity | التاريخ والهوية |
| 10 | Argument and Debate | الحجة والمناظرة |
| 11 | Academic and Formal Writing | الكتابة الأكاديمية والرسمية |
| 12 | Capstone Projects | مشاريع ختامية |

### C1 (Advanced), built only after B2 evidence

| # | English title | Arabic title |
|---|---|---|
| 1 | Complex Narratives | السرد المعقّد |
| 2 | Professional Communication | التواصل المهني |
| 3 | Academic Reading | القراءة الأكاديمية |
| 4 | Media Analysis | تحليل الإعلام |
| 5 | Economics and Society | الاقتصاد والمجتمع |
| 6 | Law and Ethics | القانون والأخلاق |
| 7 | Science and Innovation | العلوم والابتكار |
| 8 | Literature and Style | الأدب والأسلوب |
| 9 | Politics and Public Debate | السياسة والنقاش العام |
| 10 | Negotiation and Persuasion | التفاوض والإقناع |
| 11 | Research Writing | كتابة البحوث |
| 12 | Capstone | مشروع ختامي |

### C2 (Mastery), built only after C1 evidence

| # | English title | Arabic title |
|---|---|---|
| 1 | Nuance and Register | الفروق الدقيقة والمستوى اللغوي |
| 2 | Rhetoric and Style | البلاغة والأسلوب |
| 3 | Literary Texts | النصوص الأدبية |
| 4 | Specialist Domains | المجالات المتخصصة |
| 5 | Cultural Criticism | النقد الثقافي |
| 6 | Humor, Irony and Idiom | الفكاهة والسخرية والتعابير |
| 7 | Translation and Mediation | الترجمة والوساطة اللغوية |
| 8 | Public Speaking | الخطابة |
| 9 | Historical and Philosophical Texts | النصوص التاريخية والفلسفية |
| 10 | Professional Writing | الكتابة المهنية |
| 11 | Defending a Study | الدفاع عن البحث |
| 12 | Mastery Portfolio | ملف الإتقان |

**Arabic titles above are drafts.** They must be reviewed by `school-arabic-localizer` or a native speaker before they are loaded (rule in `QUALITY.md`).

## 13. Standard display on the course page

Every course record carries, in its description or metadata, the line: "Aligned to `<framework>` `<level>` (CEFR `<level>`, approximate)". Never "certified" or "official course". Never mix two frameworks in one line.

## 14. Draft data format

Drafts are JSON that extends the Studio export version 1 shape (`course.units[].lessons[].exercises[]`) with the extra fields in this file (`title_ar`, `title_target`, `metadata.ar`, `vocabulary[]`, `guidebooks[]`, `audio_manifest[]`). Fields the importer does not know are ignored until the engineering WPs land. Drafts live in `docs/agents/reports/<agent-id>/<wp-id>/` (agents) and are promoted by the owner or the super-agent into `docs/agents/languages/content/<lang>/<level>/` after sign-off. **No draft is loaded into a database by an agent.**
