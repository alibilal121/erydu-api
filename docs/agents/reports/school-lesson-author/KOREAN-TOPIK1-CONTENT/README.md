# Korean TOPIK 1 — twelve-unit beginner authoring draft

The planned beginner spine is drafted: **12 units, 48 lessons, 504 exercises, 257 vocabulary records including fixed phrases, and 12 guidebooks**. Integration unit 12 adds no new vocabulary and retrieves 24 real entries from nine earlier units. English/Arabic support is written. No import or publication occurred. This is not full-level certification. Advanced levels remain unwritten.

## Rebuild for review

Run `python3 assemble-beginner-draft.py` from this folder to assemble the twelve unit files and create `complete-beginner-draft.json` and `audio-handoff.json`. The assembler adds original unit/function hints, bilingual meaning-based feedback, unit objectives/descriptions and three-language draft course titles. It preserves every ID, answer, option and recording field. This command has no database or live-server access. Generated audio handoff has 96 listening and 48 speaking records with empty audio URLs. No generation or spending occurs.

## Checks actually run

Units 9–12 each pass eight Python checks; units 9–11 pass four local Jest checks each and unit 12 passes five. Unit 12 Jest also checks the entire 504-exercise reference graph and single-record multiple-choice answers against actual stored vocabulary. All units 1–11 local source files matched their pushed Git blob hashes before assembly. The assembler validates IDs/counts, review registry identity, and empty recordings. Full server suites for units 9–12: **not run**, DC HTTP 504. Authenticated web/Flutter: **not verified**.

Audit results for the complete draft and vocabulary review are recorded in `completion-check.md`. Empty listening audio remains a quality-gate failure by owner instruction.

## Repeated written targets

These are distinct stored records, not 257 unique lemmas. The following repeated strings need storage/review decisions; Korean 저 and 이 have different senses (pronoun/determiner and numeral/determiner), so written-string equality alone is not a deletion rule. All existing IDs are preserved.

- 저: kor-t1-u01-v06, kor-t1-v0106
- 이: kor-t1-v0032, kor-t1-v0104
- 방: kor-t1-v0091, kor-t1-v0236
- 병원: kor-t1-v0141, kor-t1-v0220
- 가방: kor-t1-v0167, kor-t1-v0239

## Required before release

Independent language/level/Arabic and owner-web/owner-app review; resolve conflicting architecture vocabulary limits; complete sound/script mapping and ASR equivalence; recorded audio; individual lesson illustrations and authenticated client checks. Courses remain unpublished and unimported. Only the owner merges.

## Guidebook enrichment (review pending)

The offline assembler now loads guidebook-supplement.json through guidebook_enrichment.py and generates guidebooks-review.json. Each guide has three bilingual rules/common mistakes, six source-backed examples, 8–12 paired key phrases and four tips. See guidebook-completion-check.md and branch-audit.log for checks and remaining gates. Prior full-audit.log used a newer audit fixture; branch-audit.log records the actual branch CLI results. No import/publication/audio generation was performed.
