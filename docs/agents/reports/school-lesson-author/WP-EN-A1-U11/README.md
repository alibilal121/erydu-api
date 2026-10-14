# English Unit 11 — Travel and Staying at a Hotel

Work package: [#273](https://github.com/alibilal121/erydu-api/issues/273). Agent: school-lesson-author. Owner requested the complete new English unit, existing audio source and free-library pictures on 2026-10-14.

## What was added

An original practical A1 extension after the existing ten units. The existing 10 units/90 lessons and all their IDs/content were preserved. This extension follows the current four-lesson architecture; it does not reshape the legacy course.

| Lesson | Purpose | Exercises |
|---|---|---:|
| Ready for the Airport | Documents, luggage, flight times, departure/arrival | 12 |
| Checking In at a Hotel | Reservation, single room, duration, breakfast | 12 |
| Asking for Help During Your Stay | Polite requests, a simple problem, checking out | 12 |
| Your Trip — Practical Checkpoint | All three unit outcomes, earlier retrieval, transfer task | 12 |

The unit has 15 new vocabulary records and 13 existing review vocabulary references (28 total). Every exercise has Arabic instruction/hint/feedback, vocabulary IDs and en-US locale. Each teaching lesson has recognition, listening, fill-blank, word-order, matching, true/false, speaking and earlier retrieval. The checkpoint tests all three outcomes. True/false answers are balanced 2/2. Alternative natural placement of please is explicitly accepted in the relevant word-order item. Matching uses the legacy all-pairs token.

Guidebook: five rules, 15 original bilingual examples, twelve useful phrases, pronunciation, common mistakes, culture and Arabic contrast tips. Grammar is stored as readable text so technical audio metadata does not leak into the current guidebook renderer.

## Media

ElevenLabs, the existing provider: Matilda and River, eleven_multilingual_v2, en-US; 290 new recordings and 38 exact-text reused recordings. Normal and 0.75-speed versions are in the manifests. The generation requested 4,287 text characters using the existing Starter subscription; this is a usage estimate, not a cash cost. The older British-English proposal conflicts with the live American-English recordings, so the extension follows the existing live variety. No cloned voices or unofficial TTS endpoints.

All 328 audio files were checked with ffprobe for MP3 format and positive duration. This is file/source-text validation, not human pronunciation sign-off. Slow/reference vocabulary example recordings are retained in the manifest; the existing database has no dedicated vocabulary example/slow-audio columns, so those extra URLs are not claimed to be independently playable in every client. Exercise metadata and guidebook phrases carry slow versions; existing clients may use their own playback-speed controls.

Eleven 3D PNG pictures are from Microsoft's Fluent Emoji collection, pinned to commit 1ffb34c752ecf5d402f04cfb4b392c77f57c54bc, MIT licensed. Original notices are in assets/LICENSE-Microsoft.txt and alongside the hosted images. Ambiguous passport/towel/gate/Wi-Fi noun illustrations were excluded from vocabulary cards; listening assessments do not show pictures that reveal the answer. Image manifest records every source, hash, dimension and licence. Asset library: https://github.com/microsoft/fluentui-emoji.

The unit illustration URL is in unit.json for a future card-map update. The live API's static card illustration map does not yet include this new ID; lesson/vocabulary image URLs are stored and hosted. No API restart or unrelated live code edits were used just to add a card cover.

## Verification

- Course audit after author refinement: zero failures, zero warnings, 4/4 lessons.
- Full backend npm test with NODE_OPTIONS=--v8-pool-size=1 and UV_THREADPOOL_SIZE=1: 89 suites, 567 tests passed. The first unrestricted test attempt was stopped after process exhaustion; bounded rerun passed.
- All 339 audio/image URLs returned successful HEAD responses with actual audio/image content types; no HTML fallback.
- Live units API HTTP 200: English now has 11 units. New lessons API HTTP 200: four lessons, including Arabic titles.
- Live DB readback: 48 new exercises, 619 total vocabulary records; exercise audit zero issues. Total English lessons: 94.
- Insertion was backed up and transactional, refused ID/order collisions, and checked the existing English content checksum before and after. No learner/user tables were read or written by the loader. It never replaces existing IDs.
- Backup: /home/eryducom/backups/english-u11-2026-10-14T17-55-41-355Z. Contains scoped English content before insertion, incoming rows, owner-only rollback SQL and checkpoint-metadata snapshot. Backups are outside git and were not committed.

## Reviews still needed

Independent language/level review, native Arabic review, human pronunciation listening and Flutter/device walkthrough are pending. The owner's Mac was offline. The unit was inserted on the owner's current request before these independent gates; it is not self-approved or marked DONE. Only the owner merges this PR. No main push or merge occurred.

## Files and operation

unit.json is the canonical authored package; manifests and validation/readback reports are evidence. prepare-media.cjs is the original one-time preparation utility using the server's existing recording cache. finalize-validate.cjs validates staged media/content. load-unit.cjs defaults to schema/baseline/collision preflight and only inserts with --apply; it must be run from the live API working directory for dotenv to resolve, on the authorized server. Running it now refuses the already-existing IDs, by design. Never run the rollback after a learner has used the unit without the owner's separate progress-preservation plan.
