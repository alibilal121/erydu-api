# Arabic (AR, as the language being studied)

**Status:** proposal. Read `ARCHITECTURE.md`, `QUALITY.md`, `AGENT-PROTOCOL.md` first.
**Standard:** CEFR-style levels A1-B2 first, with an ACTFL crosswalk. Candidate references (owner picks one, **D5**): the CEFR-based Arabic Language Reference Level Descriptions (Qatar Foundation, K-12, listed by the Council of Europe), *Al-Arabiyya Bayna Yadayk*, *Al-Kitaab fii Ta'allum al-Arabiyya*. The ALPT (Arab Academy, Cairo) is an **optional exam anchor**: it is a private school's test graded on ACTFL guidelines, not a CEFR instrument (corrected in the register).
**Live course:** `arabic-foundations`, published but **empty** (0 units). Prefix `ara-<level>`.
**Variety:** Modern Standard Arabic (MSA) first. Dialect is a separate, later decision.

## 1. Levels

| Daybook level | CEFR (approx.) | ACTFL (approx.) | Skills emphasised | Can-do summary | Status |
|---|---|---|---|---|---|
| A1 | A1 | Novice Mid to High | script, listening, speaking basics | read and write letters and short words, greet, introduce yourself, simple needs | not started |
| A2 | A2 | Novice High to Intermediate Low | + short writing | everyday exchanges, past and plans | not started |
| B1 | B1 | Intermediate Mid | + connected writing | experiences, reasons, news headlines | not started |
| B2 | B2 | Intermediate High to Advanced Low | all four | abstract topics, formal texts, argument | not started |
| C1, C2 | C1, C2 | Advanced and above | full range | after B2 evidence | later |

The CEFR-to-ACTFL columns are approximate crosswalks; the exact mapping comes from the chosen reference. The vocabulary sizes in the pasted table (about 500, 800-1,500, 2,500, 4,000) have no source; use Daybook's internal targets.

## 2. Script, sound, register

- Right-to-left. Letters in four forms (isolated, initial, medial, final); six non-connecting letters.
- Short vowels (harakat), sukun, shadda and tanween are shown fully in A1 and A2 vocabulary and reduced at B1; the long vowels are in the letters.
- Sounds: ع غ ح خ ق ص ض ط ظ ث ذ need dedicated listening and speaking practice.
- Root and pattern system introduced in unit 4 and built up each level.
- Word-order and match tiles must work right to left; Western digits (0-9) in all drills unless D5 says otherwise.
- Speech locale: `ar` (or `ar-SA` / `ar-EG` per provider; decide with D5/D9).
- **Interface in Arabic and target Arabic:** instructions use simple Arabic first, English as fallback; titles use the same text for `title_ar` and `title_target`.

## 3. Common difficulties

| For English speakers (the main audience of an Arabic course) | For heritage learners (spoken dialect, little MSA) |
|---|---|
| a new script, right to left, letters change shape | MSA vs spoken forms; formal vocabulary |
| sounds with no English equivalent (ع, ح, خ, ق, ص, ض, ط, ظ) | spelling and short-vowel conventions |
| short vowels are usually not written | case endings and formal grammar |
| root-pattern morphology; dual; broken plurals; gender of numbers | |

## 4. A1: 12 units (target title and Arabic title are the same text)

| # | English title | Arabic and target title | Grammar and function focus | Script and sound focus |
|---|---|---|---|---|
| 1 | Hello and Nice to Meet You | مرحبًا وتشرفنا | السلام عليكم and replies; pronouns (أنا، أنتَ، أنتِ، هو، هي); nominal sentence (أنا طالب); ما / من | letters 1-10; fatha, damma, kasra; sukun |
| 2 | Personal Information | المعلومات الشخصية | numbers 0-10 then to 100; nisba adjectives (مصري، مصرية); من أين أنت؟; masculine and feminine (ة) | remaining letters; tanween; shadda |
| 3 | Family and People | العائلة والأشخاص | possessive suffixes (ـي، ـك، ـه، ـها); idafa (كتاب الطالب); عندي; dual intro | connecting rules; hamza basics |
| 4 | Daily Life | الحياة اليومية | present tense (أذهب); root idea (ك-ت-ب); time; days; negation لا | long vowels; root highlighting |
| 5 | My Home | بيتي | definite article ال with sun and moon letters; هذا / هذه; في، على، تحت، أمام; يوجد | sun and moon letters in audio |
| 6 | Food and Café | الطعام والمقهى | أريد، أحب; ordering; regular plurals and broken plurals intro; quantities | ث ذ ظ contrast |
| 7 | The City and Directions | المدينة والاتجاهات | أين؛ إلى / من؛ imperative (اذهب، انعطف); ordinals | ع vs ء |
| 8 | Shopping and Clothes | التسوق والملابس | بكم؛ noun-adjective agreement (بيت كبير / كبيرة); colours (أحمر / حمراء) | ص ض ط contrast |
| 9 | Free Time and Plans | وقت الفراغ والخطط | سوف / سـ future; hobbies with masdar; يمكنني / أستطيع; invitations | ق vs ك |
| 10 | Health and Needs | الصحة والاحتياجات | عندي ألم في؛ يجب أن (intro to أن + present); advice | ح vs ه; خ |
| 11 | Travel and Real Situations | السفر والمواقف الحقيقية | past tense (ذهبتُ); كان intro; tickets, hotel | past endings in audio |
| 12 | A1 Review and Real-Life Tasks | مراجعة A1 والمهام الحياتية | integration | review |

## 5. Grammar sequence by unit (PROPOSAL; `lang-level-mapper` verifies against the chosen reference)

| # | A2 | B1 | B2 |
|---|---|---|---|
| 1 | past tense, all persons | verb forms I-X overview | reported speech |
| 2 | comparatives and superlatives (أكبر من، الأكبر) | relative pronouns (الذي، التي) | formal and news register |
| 3 | present tense, all persons; verb form I patterns | passive voice | complex idafa and adjective phrases |
| 4 | polite requests (هل يمكنني، من فضلك); imperative | إنّ and its sisters | rhetorical devices (basic) |
| 5 | numbers and counted nouns (3-10 and above) | كان and its sisters | verb forms IX-X; derived nouns |
| 6 | future and plans | subjunctive and jussive moods | legal and administrative texts |
| 7 | advice (يجب، ينبغي); body and health | conditionals (لو، إذا) | media language |
| 8 | verb forms II-III intro | masdar and active participle | classical vs modern literary style |
| 9 | past continuous with كان | broken plurals system | historical narrative |
| 10 | conditional intro (إذا) | discourse connectors | argument and counterargument |
| 11 | opinions (أعتقد أن، في رأيي); لأن / لكن | hypotheticals | academic writing |
| 12 | integration | presentation and formal letter | capstone |

## 6. C1 and C2

After B2 evidence only; classical and modern literary texts, formal rhetoric, specialised domains.

## 7. Skeleton references

The chosen reference (D5) and the books in the studio audit's books register (A1-A4): their tables of contents only. Read the Council of Europe page listing reference-level descriptions for the CEFR-based Arabic text.

## 8. Speech locale and audio

Voice: standard MSA with correct short vowels; text-to-speech must be checked for diacritics handling before ordering audio. Two voices; slow and normal at A1-A2.

## 9. Open decisions

D5 (MSA first and which reference); D9 (audio, MSA voice quality); whether to add dialect tracks later; whether the course also serves heritage learners.

### Live Level 2 update — 2026-10-15

- Course `arabic-a2`: 2/12 planned units published; 8 lessons and 96 exercises.
- Each released unit has a bilingual guidebook, normal/slow primary recordings and a fixed two-person story cast. Additional complete lesson voice packs remain deferred.
- This supersedes earlier pilot/proposal availability statements above. The original frameworks and source limitations still apply.
- Automated structural, answer-grading and audio-file checks passed. Independent language/level review, native Arabic review, human pronunciation review and a full signed-in device walkthrough remain pending. Planned coverage is not a certification of proficiency.
- Remaining unpublished units: 3–12. See `docs/agents/reports/school-lesson-author/WP-ALL-LEVEL2-20261015/level2-curriculum-plan.json`.
