# Validation

- Original Biology mechanical gates: PASS for 05–08 (31 blocks, 13 graded, fixed ordering, TFTF, allowed HTML/CSS, Arabic text).
- Actual platform schema/quality audit: PASS with 0 warnings for 05–08.
- Source-unit and caption coverage assertions: PASS.
- Local browser visual check: native xylem and animal-introduction hero/layout rendered; exercise behavior in these prose previews is not tested.
- API test suite on isolated main archive: 81 suites / 487 tests passed. Used UV_THREADPOOL_SIZE=1 and node --v8-pool-size=1 with Jest --runInBand --forceExit after unrestricted process stalled; that process was terminated. Dirty server checkout untouched.
- Server publication: all four rows validated and read back exactly after private backups.
- Production student interaction verification for the new batch, teacher review and physical phone review remain pending.
