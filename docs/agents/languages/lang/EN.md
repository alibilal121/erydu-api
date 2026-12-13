# English (EN)

**Status:** A1 planned unit structure is complete and published (2026-10-15): 12 units / 98 lessons. Automated checks passed; independent language/level review, human pronunciation review and a full learner walkthrough remain pending. A2 Unit 1 Lesson 1 is published as an owner-review pilot; the remaining A2-B2 sequences below are proposals. Read `ARCHITECTURE.md`, `QUALITY.md`, `AGENT-PROTOCOL.md` first.
**Standard:** CEFR A1-C1 (C2 later). Level words come from the Cambridge **English Vocabulary Profile** (EVP) and CEFR descriptors. **IELTS is not the course spine**: it has no A1 or A2 and is an exam. It becomes an optional exam-prep track after B2 (section 6). Corrected in the register.
**Live course:** `english-essentials`, published, 12 units / 98 lessons / 1,807 exercises / 619 vocabulary entries / 12 guidebooks / 12 unit stories (level label "Beginner"). Prefix `eng-<level>`. The English A1 content, seed and curriculum doc from earlier work exist in the repo; the mapping WP (`WP-EN-A1-MAP`) reads them first.
**Variety (recorded 2026-10-03):** British English (`en-GB`) for consistency with Cambridge/EVP; spelling follows British norms. Reversible before audio is ordered.

### A1 completion update — 2026-10-15

- Keep all original 90 lesson ids and learner progress. Units 11 and 12 add four lessons each.
- Unit 12: Meeting People and Describing Daily Life; An Everyday Outing; Travel, Plans and Asking for Help; A1 Final Practical Checkpoint. It introduces no new vocabulary and links 41 previously taught entries.
- The final guidebook has bilingual explanations, 12 recorded key phrases and nine pictures. The original story has 20 recorded/translated lines and four comprehension questions.
- Both existing ElevenLabs Matilda and River packs cover Unit 12; normal and slow recordings are available for exercise/guidebook references. Continue the established en-US recordings; the older en-GB proposal above has not been silently applied.
- Full-course structural audit: 1,807 exercises, zero failures. All exercise vocabulary links are valid, including 31 repaired legacy fill-blank links. No learner records were modified.
- Evidence: `/path/to/local/workspace/audio-work/english-u12-20261015/live-verification.json`, `audio-decode-validation.json`, and mobile `test/english_u12_content_parity_test.dart`. This is automated evidence, not independent review sign-off.


### A2 review pilot — 2026-10-15

- Separate course `english-a2`; Unit 1 **My Life and Experiences**, Lesson 1 **Have You Ever…?** Only the first lesson is playable, as requested. The remaining three unit lessons and 11 units are not created.
- 12 exercises, eight vocabulary words/chunks, bilingual illustrated guidebook (eight phrases) and an original 12-line story with three comprehension questions.
- Introductory experience pattern: have/has + regular participle (visited, tried, cooked), ever/never, short answers, before/once. Irregular participles are deferred to later lessons. A1 routines and known verbs are retrieved.
- The existing en-US Matilda/River voices continue at normal/slow speeds. 200 voice files decode without errors; 203 live media URLs pass. Nine Flutter tests pass. No existing course content or learner records were changed.
- Scope source: [Cambridge A2 Key handbook](https://www.cambridgeenglish.org/Images/610842-a2-key-handbook-for-teachers.pdf), Language specifications: present perfect simple with ever/never. All content is original. Individual vocabulary EVP lookups are not claimed.
- Author package and checks: `/path/to/local/workspace/audio-work/english-a2-u01-l01-20261015`. Owner review, independent language/Arabic review and human pronunciation review remain pending. This is not completion of Unit 1 or the A2 level.

## 1. Levels

| Daybook level | CEFR | IELTS band (official mapping, exam-prep only) | Skills emphasised | Can-do summary | Status |
|---|---|---|---|---|---|
| A1 | A1 | not mapped | listening, reading, speaking basics | introduce yourself, simple everyday needs | 12-unit course structure published; 98 lessons; independent sign-off pending |
| A2 | A2 | not mapped | + short writing | routine tasks, past and plans, simple opinions | Unit 1 Lesson 1 review pilot published: 1 lesson / 12 exercises |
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

### Live Level 2 update — 2026-10-15

- Course `english-a2`: 12/12 planned units published; 48 lessons and 576 exercises.
- Each released unit has a bilingual guidebook, normal/slow primary recordings and a fixed two-person story cast. Additional complete lesson voice packs remain deferred.
- This supersedes earlier pilot/proposal availability statements above. The original frameworks and source limitations still apply.
- Automated structural, answer-grading and audio-file checks passed. Independent language/level review, native Arabic review, human pronunciation review and a full signed-in device walkthrough remain pending. Planned coverage is not a certification of proficiency.
- Remaining unpublished units: none in the planned sequence. See `docs/agents/reports/school-lesson-author/WP-ALL-LEVEL2-20261015/level2-curriculum-plan.json`.
