# Chinese tile metadata and English/Chinese target titles

WP: WP-EN-ZH-REP-TITLES-TILES; issue #250.
Author: school-lesson-author; 2026-10-04.

## Change
- Add word_order_tokens to 70 existing Chinese word-order metadata objects. Each sequence is derived uniquely from the unchanged original tile multiset and correct answer; ambiguous or unsolvable banks are rejected.
- Fill only empty target-title columns: 56 original Chinese translations (course, 11 units, 44 lessons) and 101 copied existing English titles (course, 10 units, 90 lessons).
- English/Arabic display fields, IDs, options, answers, hints, recordings, other metadata and learner progress stay unchanged.

## Guards and checks
The fixed dated migration takes --check or --apply only. Check uses a READ ONLY consistent snapshot. Apply locks source rows, refuses changed canonical/metadata/title sources, creates a private backup before writes, updates only the listed fields, checks readback and commits atomically. Rerunning an applied batch is a no-op.
- Eight focused tests passed, including all 70 actual banks, repeated tile counts, ambiguous/invalid banks, concurrent edits, idempotency and title-field protection.
- API regression run: 22 suites, 181 tests passed.
- Projected audit with the installed CJK-aware audit version: zero FAILs on the 70 repaired items.
- JavaScript syntax checked.

## Dependencies and limits
The current installed audit includes the word_order_tokens extension from unmerged PR #236. Main alone still has the older audit; merge/review #236 together with this metadata change for repository parity. This PR does not overwrite the server's installed audit or restart the API.
Chinese title translations are original author work, not independently/native approved.
Repeated-hint and legacy lesson-size warnings remain editorial work. Stored audio presence does not certify URL availability, pronunciation or licence.
Higher levels, vocabulary examples, some translated answer options, audio attachment and physical-device checks are not finished.
Live execution and backup details will be appended after actual verification. Only the owner merges.
