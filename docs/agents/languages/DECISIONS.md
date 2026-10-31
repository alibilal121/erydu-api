# Owner decisions D1-D12: recorded

**Date:** 2026-10-03. **Basis:** the owner (Ali Bilal) delegated the decisions to Claude with the instruction "do it as best practice". Each decision below is the recommended best-practice choice. **Two decisions are not Claude's to make** because they spend money or name people: D9 and D10 stay with the owner (a procedure is given for each).
The owner may override any decision by writing "override D<number>: <choice>" in a comment on the plan or in a message to Claude; the change is then recorded here, in a new row, never by editing history.

| ID | Decision | Choice | Why | Reversible? |
|---|---|---|---|---|
| D1 | Single current language plan | **Approved.** This folder is the plan; `FINAL-LANGUAGE-PLAN.md` is background. PR #131 stays closed. | one source of truth | yes |
| D2 | Chinese: HSK version and script | **Simplified Chinese.** HSK1 stays HSK 2.0 Level 1 (150 words), as built. **HSK 2 and above do not start** until work package `WP-ZH-ALL-STD-00` has fetched the official syllabus from chinesetest.cn and recorded its version, URL and licence; the owner then pins the version. | sources conflict; building on a wrong list wastes whole levels | yes, before HSK2 |
| D3 | Spanish variety | **Spain (standard Castilian)** as the baseline. Reasons: PCIC and DELE are based on it, the A1 draft and its audio plan already target `es-ES`, and Arabic-speaking learners are close to Europe. Latin American differences (ustedes instead of vosotros, seseo, vocabulary) go in the guidebooks as notes, and a Latin American variant can be added later as a separate course. English variety: **British English** (`en-GB`) for the same consistency with Cambridge/EVP. French: France. | one variety per course; consistency with the standards | yes, **before audio is ordered** |
| D4 | Scope | **A1 to B2 first.** C1 and C2 only after B2 evidence and reviewers. | quality before breadth | yes |
| D5 | Arabic | **Modern Standard Arabic first.** Reference: the CEFR-based Arabic reference-level descriptions (Qatar Foundation) with an ACTFL crosswalk; *Al-Arabiyya Bayna Yadayk* and *Al-Kitaab* are used for table-of-contents comparison only. Dialect tracks later. | MSA is the written standard and the base for all dialects | yes |
| D6 | Six web-only games on mobile | **Not used in released courses until the Flutter app plays them** (ENG-06). | the app silently falls back to a multiple-choice view | yes |
| D7 | Arabic support text | **Required in every course and level** (titles, instructions, hints, feedback, guidebooks). | the app's main audience reads Arabic | no (core) |
| D8 | English (10/90) and Chinese (11/44) sizes | **Keep as they are**; map to the contract with `WP-EN-A1-MAP` and `WP-ZH-H1-MAP`; no re-sizing until a migration plan exists. | learner progress is attached to ids | yes |
| D9 | Audio provider and budget | **OWNER ONLY (money).** Procedure: work package `WP-ALL-AUD-00` compares at least Google Cloud Text-to-Speech, Azure Speech and ElevenLabs on: the commercial-use licence text, voices for each language, Arabic with short vowels, Chinese tones, Japanese pitch accent, price per million characters, and 10 sample sentences per language that the owner listens to. The owner then chooses and sets a budget. **No unofficial text-to-speech endpoint is ever used.** | cost and licence | yes |
| D10 | Named reviewers (people) | **OWNER ONLY (people).** Minimum before any level goes live: one fluent reviewer for Arabic (the owner can cover Arabic titles and support text), one for Spanish, and one for Turkish. Chinese before HSK2. Agents review first (G2, G3, G4) but do not replace a fluent person for a live course. | accuracy | n/a |
| D11 | New languages (French, German, Japanese, Korean) | **Deferred.** They stay registered in the plan but nothing starts until Spanish A1 has passed all gates and been published, and ENG-13 (platform readiness) is scheduled. First candidates then: French and German (Latin script), later Japanese and Korean (scripts, fonts, speech). | prove the pipeline on one course first | yes |
| D12 | Title contract and Arabic storage | **Approved.** English base `title`, `title_ar`, and a new `title_target`; Arabic support text for exercises in `metadata.ar` (no migration), new `translation_ar` and guidebook `*_ar` columns by migration. ENG-01 and ENG-02 are the first engineering work. | one rule for every language | yes |

## Resulting first steps (in this order)

1. Create the first batch of work packages (at most 15), by the super-agent:
   `WP-ALL-ENG-01`, `WP-ALL-ENG-02`, `WP-ALL-ENG-12`, `WP-ALL-ENG-16`, `WP-ES-A1-REP-01` to `-06`, `WP-ZH-ALL-STD-00`, `WP-ALL-AUD-00`, `WP-EN-A1-MAP`, `WP-ZH-H1-MAP`.
2. Spanish A1 is the only language in content production until it is published; English and Chinese mapping are light work in parallel (two languages at most).
3. Owner actions waiting: D9 (audio), D10 (names), and the account setup of `lang-vocab-curator`.

## Log of changes

| Date | Change | By |
|---|---|---|
| 2026-10-03 | D1-D8, D11, D12 recorded as best-practice choices; D9, D10 kept with the owner | Claude, on the owner's instruction |
