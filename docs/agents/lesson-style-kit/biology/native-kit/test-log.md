# Validation

- Original Biology mechanical gates: PASS for 05–08 (31 blocks, 13 graded, fixed ordering, TFTF, allowed HTML/CSS, Arabic text).
- Actual platform schema/quality audit: PASS with 0 warnings for 05–08.
- Source-unit and caption coverage assertions: PASS.
- Local browser visual check: native xylem and animal-introduction hero/layout rendered; exercise behavior in these prose previews is not tested.
- API test suite on isolated main archive: 81 suites / 487 tests passed. Used UV_THREADPOOL_SIZE=1 and node --v8-pool-size=1 with Jest --runInBand --forceExit after unrestricted process stalled; that process was terminated. Dirty server checkout untouched.
- Server publication: all four rows validated and read back exactly after private backups.
- Production student interaction verification for the new batch, teacher review and physical phone review remain pending.

## Second batch (09–12)

Original kit gates and platform audits pass for all four; every source unit and caption is covered. CSS clip-path was rejected by the kit gate during development and replaced with permitted CSS shapes before publication. Simple/stratified and connective/loose native previews were visually inspected. All 13 graded activity paths in each of lessons 09 and 10 completed correctly in the isolated actual React student renderer; answers remained in local React state. Broader activity checks for 06–08 and 11–12 remain pending. Existing game-family English headings and A–D option markers come from the unchanged renderer.

Textbook table 2-7 has a blank printed location cell for mesenchymal tissue and a handwritten location annotation. The lesson preserves the printed row and uses the printed embryonic-cell definition on p66 for context; the handwritten annotation was not added as printed book text.

Isolated preview: https://erydu.com/school-preview/native-ch2-20261008/ (05–10). Main student frontend and account progress untouched.

API recheck before second batch push: 81 suites / 487 tests passed (4.562s); log retained privately on server as api-tests-batch2.log. New migration syntax check passed.
