# Standards register: nine languages, checked

**Status:** proposal for owner approval. Docs only.
**Date:** 2026-10-02.
**Origin:** the owner pasted nine "level tables" produced by another AI. Each row below was checked against sources. Every statement is marked **CONFIRMED**, **CORRECTED** (the pasted claim was wrong or misleading), or **NOT VERIFIED** (could not be confirmed here; an agent must confirm it from the primary source before relying on it).

The machine-readable copy is `standards.json` (same folder). If the two disagree, this file wins.

## 1. Rules for using standards

1. **CEFR (A1-C2) is the common spine** for every language. Each language also names its own framework or exam (HSK, DELE, JLPT, TOPIK...). Never mix two systems in one level label.
2. **An exam is not a curriculum.** Exams measure. The syllabus skeleton (topics, grammar order, word lists) comes from the framework or reference-level description plus coursebook tables of contents. We write all lesson content ourselves.
3. **Vocabulary numbers:** quote only what the official body publishes. Where no official number exists, write "estimate" and use the Daybook internal target in `ARCHITECTURE.md`.
4. **No endorsement claims.** Course pages may say "aligned to HSK 1" or "CEFR A1 (approximate)". They must never imply certification or endorsement by the exam body.
5. **We teach, we do not register candidates.** Do not add exam-registration links to lesson content.

## 2. Overview

| Language | Daybook level labels | Framework / exam (body) | CEFR link | Skeleton for our syllabus | Daybook state (from master plan, not re-checked live) |
|---|---|---|---|---|---|
| Chinese (zh) | HSK 1-6 (7-9 later) | HSK (CLEC, Ministry of Education of China; operated by Chinese Testing International, chinesetest.cn) | approximate | Official HSK word and grammar lists (version to pin, decision D2) | HSK1 pilot live: 11 units / 44 lessons, HSK 2.0 Level 1 (150 words) |
| Spanish (es) | A1-C2 | DELE (Instituto Cervantes) | direct | PCIC inventories (Instituto Cervantes) | A1 draft exists, has defects; live course `spanish-explorer` |
| Turkish (tr) | A1-C2 | Yedi Iklim set (Yunus Emre Institute); university TOMER centres; Turkish proficiency exams (names to verify) | direct (sets built on CEFR) | Yedi Iklim tables of contents; CEFR | Published but empty (0 units) |
| English (en) | A1-C1 (C2 later) | CEFR + English Vocabulary Profile (Cambridge); IELTS only as an exam-prep track after B2 | direct | EVP word levels, CEFR descriptors | 10 units / 90 lessons exist |
| Arabic (ar) | A1-B2 first | ACTFL Proficiency Guidelines + CEFR-based Arabic reference-level descriptions; ALPT (Arab Academy, Cairo) as optional exam anchor | approximate | CEFR RLD for Arabic + coursebook TOCs (owner picks, D5) | Published but empty (0 units) |
| French (fr) | A1-C2 | DELF A1-B2 / DALF C1-C2 (France Education international) | direct | CEFR reference-level descriptions for French; DELF tables of contents | Not created |
| German (de) | A1-C2 | Goethe-Zertifikat (Goethe-Institut) | direct | Profile deutsch / Goethe exam specs | Not created |
| Japanese (ja) | N5-N1 | JLPT (Japan Foundation and JEES) | approximate | JF Standard for Japanese-Language Education, coursebook TOCs | Not created |
| Korean (ko) | TOPIK 1-6 | TOPIK (NIIED, Ministry of Education of Korea) | commonly cited, unofficial | NIKL standard curriculum for Korean, coursebook TOCs | Not created |

**Not created** means the platform has no course row yet. Creating a new language is an owner decision (see `WORK-PACKAGES.md`, phase 5).

## 3. Corrections to the pasted tables

| # | Pasted claim | Finding | Status | Source |
|---|---|---|---|---|
| 1 | HSK vocabulary: 300 / 500 / 1,000 / 2,000 / 4,000 / 5,400 / 11,000 | Sources disagree. The 2021 national standard (GF0025-2021) is reported by secondary sources to list 500 / 1,272 / 2,245 / 3,245 / 4,316 / 5,456 words for levels 1-6 and 11,092 for levels 1-9. Secondary sources say a later (2025) exam syllabus reduced the numbers (HSK 3 about 1,000) and give conflicting launch dates (pilot exams January 2026 versus a July 2026 launch). The pasted figures may follow the later syllabus. | **NOT VERIFIED.** An agent must obtain the official syllabus from chinesetest.cn and the owner pins the version (D2). Until then HSK1 stays HSK 2.0 Level 1 (150 words), as built. | [That's Mandarin](https://thatsmandarin.com/blog/new-hsk-2021-all-you-need-to-know), [HSKLord](https://hsklord.com/blog/new-hsk-3-0-complete-guide), [Wikipedia: HSK](https://en.wikipedia.org/wiki/Hanyu_Shuiping_Kaoshi) |
| 2 | HSK 1-6 speaking is a separate oral test | Plausible (HSKK). | **NOT VERIFIED** this session | none |
| 3 | HSK 7-9 is one combined advanced band | Consistent with sources. | **CONFIRMED** (secondary) | HSKLord above |
| 4 | Turkish "TOMER" is the administering body and a level system | TOMER is a network of university Turkish teaching centres, not one exam body. The national coursebook sets are the Yunus Emre Institute's Yedi Iklim, built on CEFR, A1-C2. | **CORRECTED** | [Yedi Iklim study](https://acikerisim.nevsehir.edu.tr/handle/20.500.11787/497?show=full), [TOMER coursebooks](https://tomer.sdu.edu.tr/en/turkish-course/coursebooks-12318s.html) |
| 5 | English levels are IELTS Band 1-9 | IELTS is an exam with bands. It has no A1 or A2. Official mapping: B1 = 4.0-5.0, B2 = 5.5-6.5, C1 = 7.0-8.0 (8.0 sometimes C1-C2), C2 = 8.5-9.0. The band descriptors in the paste are the standard ones. | **CORRECTED.** Use CEFR + English Vocabulary Profile for course levels; IELTS Academic/General become an optional exam-prep track after B2. | [IELTS to CEFR table](https://www.ielts.international/hi/cefr-to-ielts) |
| 6 | Spanish vocabulary about 1,000 / 3,000 / 5,000 / 8,000 / 10,000 / 20,000 per DELE level | No DELE vocabulary quota was found. The official content reference is the PCIC (Plan curricular, Instituto Cervantes) inventories. The counts are not official. | **CORRECTED:** treat as estimates; do not quote them to learners | [DELE overview](https://en.wikipedia.org/wiki/DELE), PCIC (see `lang/ES.md`) |
| 7 | French DELF / DALF grammar tables and "key theme progression" | DELF A1-B2 and DALF C1-C2 by France Education international are well known. The detailed grammar lists and the "theme progression" lines were not checked and one (C2 = "remedier a ses manques") could not be sourced. | **NOT VERIFIED.** Do not use the theme progression. Grammar order comes from the French reference-level descriptions (A1-B2 volumes). | none |
| 8 | German Goethe-Zertifikat A1-C2 | The CEFR descriptor text pasted is generic CEFR wording. | **NOT VERIFIED** for exam specifics; descriptors are fine as CEFR text | none |
| 9 | JLPT vocabulary N5 800-1,000, N4 2,000, N3 4,000, N2 7,000, N1 10,000+; kanji 100 / 300 / 600 / 1,000 / 2,000+ | The JLPT has published no official vocabulary or kanji lists since 2010. Community estimates: words about 800 / 1,500 / 3,750 / 6,000 (N1 about 10,000); kanji about 100 / 300 / 650 / 1,000 / 2,000. The pasted N4, N3 and N2 word counts were too high. | **CORRECTED** (estimates only) | [Skritter](https://blog.skritter.com/2015/02/jlpt-n5-n1-lists), [Sakuraflow](https://www.sakuraflow.app/blog/kanji-per-jlpt-level) |
| 10 | JLPT: N5=A1, N4=A2, N3=B1, N2=B2, N1=C1 | Commonly cited approximate mapping; some sources put N1 at C1-C2. | **CONFIRMED** as approximate | [JLPT study guide](https://www.japonin.com/jlpt-study-guide.html) |
| 11 | "CEFR indication added to JLPT score reports from December 2025" | No source found. | **NOT VERIFIED** | none |
| 12 | JLPT does not test speaking or writing | Consistent with the exam's structure. | **CONFIRMED** (secondary) | JLPT guides above |
| 13 | TOPIK: levels 1-6, TOPIK I = 1-2, TOPIK II = 3-6, NIIED | TOPIK I has reading and listening; TOPIK II has listening, reading and writing. Mapping 1=A1, 2=A2, 3=B1, 4=B2, 5=C1, 6=C2 is stated by sources but is not an official CEFR certification. | **CONFIRMED** (structure); mapping approximate | [Wikipedia: TOPIK](https://en.wikipedia.org/wiki/Test_of_Proficiency_in_Korean) |
| 14 | TOPIK vocabulary 800 / 1,500-2,000 | No source found. | **NOT VERIFIED** | none |
| 15 | Arabic ALPT "A1-C2, direct CEFR", endorsed by ICCI | ALPT is run by Arab Academy, a private language school in Cairo; grading follows ACTFL guidelines, not CEFR directly. The ICCI endorsement was not found. | **CORRECTED.** ALPT is an optional exam anchor only; the course spine is CEFR with an ACTFL crosswalk. | [ALPT guide](https://www.arabacademy.com/arabic-language-proficiency-test/), [ALPT structure](https://www.arabacademy.com/links/test_alpt_what_e.htm) |
| 16 | Arabic vocabulary about 500 / 800-1,500 / 2,500 / 4,000 | No source found. | **NOT VERIFIED** | none |
| 17 | Arabic CEFR level descriptions exist | A CEFR-based K-12 Arabic Language Reference Level Description by the Qatar Foundation is listed on the Council of Europe site. | **CONFIRMED** as a candidate reference | [Council of Europe RLD list](https://www.coe.int/en/web/common-european-framework-reference-languages/reference-level-descriptions), [Qatar Foundation RLD](https://rm.coe.int/k-12-arabic-language-reference-level-descriptions-based-on-cefr-concep/1680ae495a) |
| 18 | "When a user selects a language, display the official standard name... and link to the registration site" | Keep: show standard name, level system and CEFR mapping. Drop: registration links (rule 5). Keep: never conflate two standards. | **ADOPTED with change** | none |

## 4. Per-language reference notes

Details per language are in `lang/<CODE>.md`: levels, skills, script, grammar order, unit rows, titles in the target language, English and Arabic.

| Code | File |
|---|---|
| ES | `lang/ES.md` |
| ZH | `lang/ZH.md` |
| TR | `lang/TR.md` |
| EN | `lang/EN.md` |
| AR | `lang/AR.md` |
| FR | `lang/FR.md` |
| DE | `lang/DE.md` |
| JA | `lang/JA.md` |
| KO | `lang/KO.md` |

## 5. Verified and not verified

**Verified in this session (web search, secondary sources unless stated):** the facts marked CONFIRMED or CORRECTED above, and the Yedi Iklim, IELTS-CEFR, TOPIK, ALPT and Arabic RLD references.
**Not verified:** every row marked NOT VERIFIED; all vocabulary counts that are not tied to a primary source; licence terms of every word list; the exact current exam specifications of DELF, Goethe, JLPT and TOPIK.
**Not run:** none of this changes code or data.
