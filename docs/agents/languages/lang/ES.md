# Spanish (ES)

**Status:** proposal. Read `ARCHITECTURE.md`, `QUALITY.md`, `AGENT-PROTOCOL.md` first.
**Standard:** CEFR A1-C2; exam DELE (Instituto Cervantes); content inventories: PCIC (*Plan curricular del Instituto Cervantes*). Prefix `spa-<level>`; live A1 course id `spanish-explorer`.
**Variety (D3, recorded 2026-10-03):** standard Spain (Castilian), speech locale `es-ES`. Latin American differences (ustedes instead of vosotros, seseo, vocabulary) appear as notes in the guidebooks; a Latin American variant can become a separate course later. Reversible only before audio is ordered.

## 1. Levels

| Daybook level | CEFR | Skills emphasised | Can-do summary | Status |
|---|---|---|---|---|
| A1 | A1 | listening, reading, speaking basics | introduce yourself, ask and answer simple personal questions, handle simple everyday needs | draft exists with defects (PR #121, on `main`); repair first |
| A2 | A2 | + short writing | describe past events and plans simply, handle routine tasks (services, shopping, health) | not started |
| B1 | B1 | + connected writing | narrate experiences, give reasons and opinions, deal with most travel situations | not started |
| B2 | B2 | all four, argumentation | discuss abstract topics, follow news and films, write clear detailed text | not started |
| C1, C2 | C1, C2 | full range | only after B2 evidence and reviewer capacity | later |

## 2. Sound, script, register

- Alphabet and sounds: five pure vowels, rolled r (rr), b/v same sound, ñ, ll/y (variety-dependent), c/z/s (variety-dependent), stress and written accents.
- Punctuation: inverted ¿ and ¡. Accents and ñ required in written answers; see `ARCHITECTURE.md` section 11 on grading.
- Register: tú / usted from unit 1; vosotros taught from A1 (Spain variety, D3) with ustedes as the polite plural; voseo is not taught.
- Speech locale: `es-ES` (D3).

## 3. Common difficulties

| For Arabic speakers | For English speakers |
|---|---|
| no /p/ in Arabic (p/b confusion); five vowels instead of three | ser vs estar; gender of nouns |
| definite article only in Arabic; Spanish has indefinite articles and contracts (al, del) | subjunctive; past tense contrast (pretérito vs imperfecto) |
| no present-tense "to be" in Arabic; ser/estar need explicit teaching | rolled r; pure vowels; false friends (embarazada, constipado) |
| adjective after the noun matches Arabic order (an advantage to point out) | gender and number agreement of adjectives |

## 4. A1: 12 units (existing draft; keep ids `spa-a1-u01...u12`)

| # | English title | Arabic title | Target title (as in the draft) | Grammar and function focus | Sound and script focus |
|---|---|---|---|---|---|
| 1 | Hello and Nice to Meet You | مرحبًا وتشرفنا | Hola y mucho gusto | greetings, introductions; tú / usted; subject pronouns; ser (soy, eres, es); me llamo; question words quién, cómo | five vowels; alphabet; names spelled aloud |
| 2 | Personal Information | المعلومات الشخصية | Información personal | numbers 0-100; tener + años; ser de / vivir en; nationalities and gender; phone and email | c, z, s; numbers; spelling |
| 3 | Family and People | العائلة والأشخاص | Familia y personas | mi / tu / su; tener; hay; gender and number of nouns and adjectives; describing people | stress rules; plural -s / -es |
| 4 | Daily Life | الحياة اليومية | La vida diaria | present of regular -ar -er -ir; common irregulars; time (¿qué hora es?); days; frequency adverbs; reflexive intro | j, g; rr |
| 5 | My Home | بيتي | Mi casa | estar for location; hay vs está; en, sobre, debajo de, al lado de; articles; este / ese | ll, y; accent marks intro |
| 6 | Food and Café | الطعام والمقهى | Comida y café | gustar and me gusta; querer, quisiera; ordering; quantities; prices | ñ; h silent |
| 7 | The City and Directions | المدينة والاتجاهات | La ciudad y las direcciones | ir a; estar; directions (gira, sigue, derecha, izquierda); cerca / lejos; ordinals | ch; written accents on ordinals |
| 8 | Shopping and Clothes | التسوق والملابس | Compras y ropa | demonstratives; colours with agreement; prices; llevar, probar; sizes; comparison intro | v vs b; numbers 100+ |
| 9 | Free Time and Plans | وقت الفراغ والخطط | Tiempo libre y planes | poder, saber; ir a + infinitive; invitations; hobbies; weather basics | intonation of questions |
| 10 | Health and Needs | الصحة والاحتياجات | Salud y necesidades | doler (me duele); tener + noun; necesitar, deber; estar + adjective | ue, ie diphthongs |
| 11 | Travel and Real Situations | السفر والمواقف الحقيقية | Viajes y situaciones reales | polite requests (quería, ¿podría?); hotel, station, airport phrases; 24-hour times; future with ir a | linking words in speech |
| 12 | A1 Review and Real-Life Tasks | مراجعة A1 والمهام الحياتية | Repaso A1 y situaciones reales | integration of introductions, routines, food, shopping, directions, health | review |

Lesson titles of the existing draft are kept (for example unit 1: Saludos básicos, Presentarse, Tú y usted, Repaso de saludos). `WP-ES-A1-REP-03` supplies the English and Arabic titles of all 48 lessons. The target title stays in the draft's Spanish.

## 5. Grammar sequence by unit (themes from `ARCHITECTURE.md` section 12). PROPOSAL: `lang-level-mapper` checks it against PCIC before the syllabus WP starts.

| # | A2 | B1 | B2 |
|---|---|---|---|
| 1 | pretérito perfecto (he vivido); ya, todavía no | perfecto vs indefinido; narrating experiences | reported speech (dijo que); tense shifts |
| 2 | comparatives and superlatives; ser / estar / hay contrast | imperfecto for description (vivía) | probability in future and conditional |
| 3 | stem-changing presents; tener que, hay que, deber | simple future; polite conditional; perífrasis (acabar de, llevar + gerundio) | formal connectors; register |
| 4 | object pronouns lo / la; imperative tú and usted; polite requests | imperfect vs preterite in narration | passive with ser; se passive |
| 5 | se impersonal; quantities; antes de / después de + infinitive | combined pronouns (se lo); imperative + pronouns | subjunctive after emotions and doubt |
| 6 | pretérito indefinido regular and irregular; time markers | pluperfect; formal complaints | conditional sentences, type 2 and 3 (si hubiera... habría) |
| 7 | doler; recomendar + infinitive; advice | present subjunctive intro (es bueno que) | subjunctive in relative clauses |
| 8 | gustar-type verbs (encantar, interesar); también / tampoco | relative pronouns (que, donde, quien); por vs para | concessive clauses (aunque, a pesar de que) |
| 9 | imperfecto (description and habit) vs indefinido intro | conjunctions of contrast and cause | temporal connectors (en cuanto, hasta que, mientras) |
| 10 | ir a + infinitive; pensar + infinitive; simple future intro | subjunctive after opinion (no creo que); ojalá | argument structure; nuance and softening |
| 11 | creo que, estoy de acuerdo; preferir; comparing options | si + imperfect subjunctive intro (si tuviera) | academic register; nominalization |
| 12 | integration: pronouns, por / para basics, connectors | presentation and formal email | capstone: debate, report |

## 6. C1 and C2

C1 and C2 unit rows are written only after B2 evidence. The syllabus WP must follow PCIC C1-C2 inventories and DELE C1 / C2 task types, adding register, idiom, irony, and specialised domains.

## 7. Skeleton references (read the table of contents only; write everything ourselves)

PCIC (Instituto Cervantes); DELE level descriptions; ELE coursebook series named in the studio audit's books register (`docs/agents/reports/school-lesson-author/language-studio/language-books-register.md`, S3-S6). The books register marks each as VERIFIED or NOT VERIFIED.

## 8. Speech locale and audio

- `metadata.lang`: `es-ES` (D3); never the default.
- Two voices per level; slow and normal at A1-A2; no unofficial text-to-speech endpoint (owner decision D9).

## 9. Open decisions

D9 (audio, owner); D10 (named native reviewers); whether the existing Spanish title stays as `title_target` once ENG-01 lands (recommended: yes).

### Live Level 2 update — 2026-10-15

- Course `spanish-a2`: 12/12 planned units published; 48 lessons and 576 exercises.
- Each released unit has a bilingual guidebook, normal/slow primary recordings and a fixed two-person story cast. Additional complete lesson voice packs remain deferred.
- This supersedes earlier pilot/proposal availability statements above. The original frameworks and source limitations still apply.
- Automated structural, answer-grading and audio-file checks passed. Independent language/level review, native Arabic review, human pronunciation review and a full signed-in device walkthrough remain pending. Planned coverage is not a certification of proficiency.
- Remaining unpublished units: none in the planned sequence. See `docs/agents/reports/school-lesson-author/WP-ALL-LEVEL2-20261015/level2-curriculum-plan.json`.
