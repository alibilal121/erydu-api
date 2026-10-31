# Turkish (TR)

**Status:** proposal. Read `ARCHITECTURE.md`, `QUALITY.md`, `AGENT-PROTOCOL.md` first.
**Standard:** CEFR A1-C2. Reference sets: the Yunus Emre Institute's *Yedi Iklim* (A1-C2, built on CEFR, verified), and the Turkish teaching sets of university TOMER centres. TOMER is a network of university centres, **not** a single exam body (corrected in the register). Names of the proficiency exams: NOT VERIFIED.
**Live course:** `turkish-journey`, published but **empty** (0 units). Prefix `tur-<level>`.
**Script:** Latin, 29 letters. Special letters: ç ğ ı İ ö ş ü. Never replace them with ASCII.

## 1. Levels

| Daybook level | CEFR | Skills emphasised | Can-do summary | Status |
|---|---|---|---|---|
| A1 | A1 | listening, reading, speaking | introduce yourself, ask and answer personal questions, handle basic needs | not started |
| A2 | A2 | + short writing | talk about past events and plans, handle shops, services and travel | not started |
| B1 | B1 | + connected writing | narrate experiences, give reasons, follow main points | not started |
| B2 | B2 | all four | discuss abstract topics, understand news, write arguments | not started |
| C1, C2 | C1, C2 | full range | after B2 evidence | later |

## 2. Sound, script, register

- Eight vowels, with front/back and rounded/unrounded contrast; vowel harmony is the central rule and starts in unit 1 (two-way A/E, then four-way I/İ/U/Ü).
- Consonant harmony and softening (kitap - kitabı) from unit 3.
- Agglutination: suffix chains are shown as highlighted segments in guidebooks and tiles.
- Register: sen / siz from unit 1; polite requests from A2.
- Speech locale: `tr-TR`.

## 3. Common difficulties

| For Arabic speakers | For English speakers |
|---|---|
| vowel harmony; ö, ü, ı | vowel harmony; agglutination |
| Turkish has no gender and no definite article (simpler than Arabic) | verb-final word order |
| many Arabic-origin loanwords help vocabulary (point them out, with care for changed meaning) | case suffixes instead of prepositions |
| verb-final word order; suffixes instead of prepositions | evidential past -mIş |

## 4. A1: 12 units

| # | English title | Arabic title | Target title | Grammar and function focus | Sound and script focus |
|---|---|---|---|---|---|
| 1 | Hello and Nice to Meet You | مرحبًا وتشرفنا | Merhaba, memnun oldum | greetings; ben, sen, o; to-be suffixes -(y)Im, -sIn; question particle mI | alphabet; eight vowels; ı vs i |
| 2 | Personal Information | المعلومات الشخصية | Kişisel bilgiler | numbers 0-100; age with -DA + copula; origin with -DAn and -lI; phone | ç ş ğ; consonant harmony d/t |
| 3 | Family and People | العائلة والأشخاص | Aile ve insanlar | plural -lAr; possessive suffixes; var / yok; adjectives | ö ü; softening |
| 4 | Daily Life | الحياة اليومية | Günlük hayat | present continuous -(I)yor; negative -mA-; time (saat kaç?); days | four-way harmony in suffixes |
| 5 | My Home | بيتي | Evim | locative -DA; üstünde, altında, yanında; bu, şu, o; var / yok for place | consonant assimilation |
| 6 | Food and Café | الطعام والمقهى | Yemek ve kafe | accusative -(y)I; istemek; -mAk istiyorum; ordering; quantities | buffer letters y, n, s |
| 7 | The City and Directions | المدينة والاتجاهات | Şehir ve yol tarifi | dative -(y)A; ablative -DAn; nerede, nereye, nereden; imperative; ordinals | stress in questions |
| 8 | Shopping and Clothes | التسوق والملابس | Alışveriş ve giysiler | prices (kaç lira); colours; -lI, -sIz; daha | numbers 100+ |
| 9 | Free Time and Plans | وقت الفراغ والخطط | Boş zaman ve planlar | -(y)Abil- ability; intention; invitations; -(y)AlIm suggestion | intonation |
| 10 | Health and Needs | الصحة والاحتياجات | Sağlık ve ihtiyaçlar | body parts; başım ağrıyor; -mAlI necessity; hasta | ğ lengthening |
| 11 | Travel and Real Situations | السفر والمواقف الحقيقية | Seyahat ve gerçek durumlar | past -DI introduced; tickets, hotel; polite requests -(y)Abilir miyim | past suffix harmony |
| 12 | A1 Review and Real-Life Tasks | مراجعة A1 والمهام الحياتية | A1 tekrarı ve gerçek görevler | integration | review |

## 5. Grammar sequence by unit (PROPOSAL; `lang-level-mapper` checks against Yedi Iklim tables of contents before the syllabus WP)

| # | A2 | B1 | B2 |
|---|---|---|---|
| 1 | past -DI in full (all persons, negative, question) | evidential past -mIş | reported speech (dedi ki, -DIĞInI söyledi) |
| 2 | comparatives and superlatives; -ki | relative participle -An | formal register; -mAsI, -DIğI in depth |
| 3 | aorist -Ir / -Ar (habits, offers); -mAlI review | object participle -DIk | written style -mAktAdIr |
| 4 | polite requests and offers | converbs -ArAk, -(y)Ip | complex relative clauses |
| 5 | quantity words (biraz, birkaç); ordering | passive -(I)l-, -(I)n- | purpose and result clauses |
| 6 | future -(y)AcAk; time expressions | causative -DIr- | formal and legal registers; -mAlIdIr |
| 7 | advice (-mAlI, -sA iyi olur); health vocabulary | conditional -sA; eğer | concession (-sA da, -DIğI hâlde) |
| 8 | -mAyI sevmek; leisure vocabulary | -DIğI için; -mAsI gerek | literary tenses and style |
| 9 | past continuous -(I)yordu | temporal clauses -(y)ken, -(y)IncA, -DIkçA | -DIğI sırada; discourse markers |
| 10 | conditional intro; suggestions -sAk | opinion and agreement (bence, katılıyorum) | connectors (oysa, halbuki, ne var ki) |
| 11 | opinions: bence; çünkü / için | hypotheticals (-sAydI, -(y)AcAktI) | nominalizations -mA, -Iş in academic prose |
| 12 | integration | presentation and formal email | capstone: report and debate |

## 6. C1 and C2

Written after B2 evidence, following Yedi Iklim C1-C2 content and the exam task types, adding register, idiom, literary and academic Turkish.

## 7. Skeleton references

Yedi Iklim (Yunus Emre Institute); *Istanbul Yabancilar Icin Turkce*; Gazi TOMER sets; see the studio audit's books register, T1-T3. Tables of contents only.

## 8. Speech locale and audio

`metadata.lang`: `tr-TR`. Two voices; slow and normal at A1-A2. Check that text-to-speech reads dotted and dotless i correctly before ordering audio.

## 9. Open decisions

D9 (audio); D10 (native reviewers); the exact exam names to mention (verify); whether Arabic-origin loanwords get a separate tag.

### Live Level 2 update — 2026-10-15

- Course `turkish-a2`: 2/12 planned units published; 8 lessons and 96 exercises.
- Each released unit has a bilingual guidebook, normal/slow primary recordings and a fixed two-person story cast. Additional complete lesson voice packs remain deferred.
- This supersedes earlier pilot/proposal availability statements above. The original frameworks and source limitations still apply.
- Automated structural, answer-grading and audio-file checks passed. Independent language/level review, native Arabic review, human pronunciation review and a full signed-in device walkthrough remain pending. Planned coverage is not a certification of proficiency.
- Remaining unpublished units: 3–12. See `docs/agents/reports/school-lesson-author/WP-ALL-LEVEL2-20261015/level2-curriculum-plan.json`.
