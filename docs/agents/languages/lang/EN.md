# English (EN)

**Status:** proposal. Read `ARCHITECTURE.md`, `QUALITY.md`, `AGENT-PROTOCOL.md` first.
**Standard:** CEFR A1-C1 (C2 later). Level words come from the Cambridge **English Vocabulary Profile** (EVP) and CEFR descriptors. **IELTS is not the course spine**: it has no A1 or A2 and is an exam. It becomes an optional exam-prep track after B2 (section 6). Corrected in the register.
**Live course:** `english-essentials`, published, 10 units / 90 lessons (level label "Beginner"). Prefix `eng-<level>`. The English A1 content, seed and curriculum doc from earlier work exist in the repo; the mapping WP (`WP-EN-A1-MAP`) reads them first.
**Variety (recorded 2026-10-03):** British English (`en-GB`) for consistency with Cambridge/EVP; spelling follows British norms. Reversible before audio is ordered.

## 1. Levels

| Daybook level | CEFR | IELTS band (official mapping, exam-prep only) | Skills emphasised | Can-do summary | Status |
|---|---|---|---|---|---|
| A1 | A1 | not mapped | listening, reading, speaking basics | introduce yourself, simple everyday needs | 90-lesson course exists, not on the contract |
| A2 | A2 | not mapped | + short writing | routine tasks, past and plans, simple opinions | not started |
| B1 | B1 | 4.0-5.0 | + connected writing | experiences, reasons, travel, work | not started |
| B2 | B2 | 5.5-6.5 | all four | abstract topics, news, arguments | not started |
| C1 | C1 | 7.0-8.0 | full range | fluent, flexible, academic and professional | after B2 evidence |
| C2 | C2 | 8.5-9.0 | full range | near-native | later |

IELTS bands: B1 = 4.0, 4.5, 5.0; B2 = 5.5, 6.0, 6.5; C1 = 7.0, 7.5 (8.0 sometimes C1-C2); C2 = 8.5, 9.0 ([IELTS to CEFR table](https://www.ielts.international/hi/cefr-to-ielts)).

## 2. Sound, spelling, register

- Sound focus from unit 1: the alphabet and name spelling; short and long vowels (ship, sheep); /p/ and /b/; /v/ and /f/; th sounds; word stress and sentence stress.
- Spelling variety (British / American) declared in the course record.
- Register: formal / informal from A2 (greetings, requests, emails).
- Speech locale: `en-GB` or `en-US`.

## 3. Common difficulties

| For Arabic speakers | For most learners |
|---|---|
| no /p/ and /v/ in Arabic (p/b, v/f confusion); consonant clusters get an inserted vowel | irregular spelling versus sound |
| no present-tense "to be" in Arabic | present perfect versus past simple |
| articles (a, an, the) work differently from the Arabic definite article | third-person -s; countable and uncountable nouns |
| English word order is fixed (Arabic allows verb-first order) | phrasal verbs; prepositions |

## 4. A1: 12 units (the English title is also the target title)

| # | English title | Arabic title | Grammar and function focus | Sound and spelling focus |
|---|---|---|---|---|
| 1 | Hello and Nice to Meet You | مرحبًا وتشرفنا | to be (am, is, are); subject pronouns; my / your; What's your name? Where are you from? | alphabet; spelling names |
| 2 | Personal Information | المعلومات الشخصية | numbers 0-100; age; a / an; plural nouns; phone and email | numbers 13/30; th |
| 3 | Family and People | العائلة والأشخاص | possessive 's; he / she / they; have got; adjectives | /s/ /z/ /iz/ endings |
| 4 | Daily Life | الحياة اليومية | present simple (I, you, we, they); time; days; adverbs of frequency | third-person -s |
| 5 | My Home | بيتي | there is / there are; prepositions of place; this / that / these / those; some / any | schwa; word stress |
| 6 | Food and Café | الطعام والمقهى | countable and uncountable; would like; Can I have...?; like / don't like | /θ/ and /ð/ |
| 7 | The City and Directions | المدينة والاتجاهات | imperatives; prepositions of movement; Where is...?; ordinals | stress in questions |
| 8 | Shopping and Clothes | التسوق والملابس | How much...?; colours; adjective order basics; this one / that one | numbers and prices |
| 9 | Free Time and Plans | وقت الفراغ والخطط | can / can't; like + -ing; present continuous; be going to (intro) | /æ/ vs /e/ |
| 10 | Health and Needs | الصحة والاحتياجات | body parts; have / has + ailment; need, should; feelings | long vs short vowels |
| 11 | Travel and Real Situations | السفر والمواقف الحقيقية | would like / could for requests; tickets, hotel; time prepositions | linking |
| 12 | A1 Review and Real-Life Tasks | مراجعة A1 والمهام الحياتية | integration | review |

`WP-EN-A1-MAP` maps the 90 existing lessons into this contract (or records why it cannot), supplies Arabic titles and support text, and does not rewrite working content without a reason.

## 5. Grammar sequence by unit (PROPOSAL; check against EVP and CEFR descriptors)

| # | A2 | B1 | B2 |
|---|---|---|---|
| 1 | present perfect (experience); ever / never | present perfect vs past simple; narrating | reported speech and reporting verbs |
| 2 | comparatives and superlatives; as...as | defining relative clauses; non-defining | passive in all tenses |
| 3 | modals: must, have to, should; obligation | past continuous vs past simple | formal connectors; hedging |
| 4 | requests and offers (could, would, shall); object pronouns | first and second conditionals | complex noun phrases; nominalization |
| 5 | countable and uncountable quantifiers (much, many, a lot of) | passive (present and past) | wish and if only; third and mixed conditionals |
| 6 | past simple regular and irregular; time markers | used to; would for past habits | inversion for emphasis |
| 7 | advice and suggestions; imperatives | modals of deduction (must be, might) | cleft sentences |
| 8 | verb + -ing / to + infinitive | gerund and infinitive patterns | participle clauses |
| 9 | past continuous intro | reported speech (statements) | discourse markers and cohesion |
| 10 | future: will vs going to | zero, first, second conditionals; unless | argument structure; counterarguments |
| 11 | opinions: I think, in my opinion; because / so | wishes and hypotheticals (I wish...) | academic register |
| 12 | integration | presentation and formal email | capstone |

## 6. Optional exam-prep track (after B2)

An IELTS preparation course (Academic or General Training) is a separate course family `english-ielts-<band>` built on top of B2 and C1. It teaches test formats (listening four parts, reading three passages, writing task 1 and 2, speaking parts 1-3) and the four band criteria for writing and speaking (task achievement or response, coherence and cohesion, lexical resource, grammatical range and accuracy; pronunciation for speaking). It is never used to define A1-B1 content. Not scheduled.

## 7. Skeleton references

EVP (Cambridge English Profile); CEFR Companion Volume (Council of Europe); Cambridge exam vocabulary lists (A2 Key, B1 Preliminary); common coursebook series in the studio audit's books register (E1-E5). Tables of contents only.

## 8. Speech locale and audio

`metadata.lang`: `en-GB` or `en-US` per the variety decision. Two voices; slow and normal at A1-A2.

## 9. Open decisions

English variety; D8 (keep 10 units / 90 lessons or normalize); D9 (audio); whether an IELTS track is wanted and when.
