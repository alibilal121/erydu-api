# Multilingual sentence-tile audit fix

WP: WP-ALL-ENG-03-TILES — issue #235

## Problem and change

Main's read-only audit splits every answer on spaces. The Japanese beginner draft contains 48 word-order exercises with explicit metadata.word_order_tokens, so all 48 are falsely rejected despite matching the authored sentence. This change validates the exact tile multiset against explicit metadata and reconstructs the canonical written answer. Compact reconstruction is limited to unspaced Han/Hiragana/Katakana answers; English and Korean retain written spaces. Missing, extra, malformed or stale token metadata continues to fail R3.

Repeated word tiles are allowed for word-order/sentence-builder only, with their occurrence count validated by R3. Multiple-choice duplicate options still fail R2. Missing options now fail R3 instead of bypassing that check. The existing audit CLI remains unchanged in usage and exit behavior; module exports permit direct regression testing without running the CLI on import.

## Checks actually run

- node --check scripts/audit-course-draft.js and __tests__/courseDraftTiles.test.js: passed.
- npm test -- --runInBand: 22 suites / 190 tests passed. Local mocked API tests, temporary local ports; not live database tests. Initial reconstructed checkout lacked a shared source-module reference; restored the unchanged matching module and reran successfully.
- CLI on Japanese compiled draft: 12 units / 48 lessons, **96 failures / zero warnings**, exit 1. All remaining failures are R5 missing listening audio, down from 144 (96 R5 plus 48 false R3).
- CLI on Korean compiled draft: 12 units / 48 lessons, **96 failures / zero warnings**, exit 1, unchanged missing listening audio.
- Regression cases include real Japanese/Korean/Chinese sentence shapes, NFC accents, shuffled tiles, repeated occurrences, missing/extra/wrong tiles, bad canonical order, changed answer, empty/non-array/null tokens, malformed JSON, absent options, and English/Korean merged-word rejection. CLI fixture confirms malformed tiles and missing audio still fail and leaves input bytes untouched.

## Reproducibility and scope

Base: main a5bc761ea96da6e2798b627693a96bea2d5fe72d. Runtime/tests reconstructed from exact Git blob identities; dependency lock matches the existing local install. Japanese source: PR #204 head aabf417a58d271d0bba4efcbf987d4f07d3e2d4d; Korean: PR #205 head 6f290aaad7b48974822c769a2f15bb695f728d44. Run each report folder's offline assemble-beginner-draft.py, then run this branch's audit against complete-beginner-draft.json. Included logs record actual results, not a passing quality gate.

No course data, IDs, answers, options, recordings, live files, API handlers, admin panel or database changed. No generation or new billing. No .github changes. Separate engineering PR; the course branches still carry their old auditor until the owner chooses how to integrate it. No automatic merges.

## Not verified

Independent code review, language/level/Arabic/client quality gates, actual Flutter/web walkthrough, server execution, deployment and publication: not verified/not run. All Desktop Commander server devices are offline. Audio deliberately remains empty. Advanced courses remain unfinished. This validates declared tile integrity; it does not certify pedagogical word boundaries or native phrasing.


## Server staging verification — 2026-10-04

Desktop Commander restored; server user eryducom, host nl1-cl8-ats1.a2hosting.com. Exact own commits checked out in detached worktrees under /path/to/local/workspace/staging/language-20261004/{japanese,korean,audit}; live API checkout untouched. Node 22 at /opt/alt/alt-nodejs22/root/usr/bin/node. Dependency lock files byte-match the installed API dependency lock; staging links dependencies only, no secret/environment files.

Commands actually run: Node 22 node_modules/jest/bin/jest.js --runInBand in each worktree. Japanese 33 suites/223 tests, Korean 34 suites/227 tests, audit 22 suites/190 tests all passed. Both offline assemblers rebuilt 12 units/48 lessons/504 exercises/257 vocabulary records/12 guides. The new audit CLI on each generated package reports 96 R5 missing-audio failures, zero warnings, exit 1. All remains unpublished/unimported. No API restart, migration or live deployment. The shared API still contains another agent's uncommitted school edits; those were neither changed nor activated by this verification.

Independent G2-G5 review and advanced-level work remain unfinished. Staging checks do not substitute for client walkthroughs or language approval.
