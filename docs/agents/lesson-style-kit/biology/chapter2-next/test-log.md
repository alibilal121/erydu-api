# Validation — 2026-10-08

- Original Biology mechanical gates: ALL PASS for both lessons. Exactly 31 blocks, 22 activities, 13 graded blocks, fixed array/slot order; allowed types/tags/attributes, one h1, scoped CSS, integral timeline percentages, Arabic-only authored content, no placeholders.
- Actual live curriculumService validator: zero errors for both lesson JSONs; repeated by publication script before any update.
- Source inclusion: all 14 classification units and all 9 ground-tissue transcription fields present. Coverage documented separately.
- Isolated actual React student renderer: all 6 quizzes, 4 true/false and 3 matching blocks completed correctly for each lesson. Ground-tissue fill 3/3, grouping 4/4, order 5/5, word bank 4/4, type answer 1/1, flashcard flip, writing completion/model display, balloon scoring and timed quiz exercised. Tests never submitted answers to a live learner account.
- Timed-quiz defect found and fixed: bonus-point score had been used as number correct; delayed callbacks used stale totals/lives. Retest: 5 correct gives 5/5; 3 wrong stops at 0/5. Bonus stars remain separate. Timed games wait for explicit start. Balloon fixture popped two distinct correct statements out of three before timeout; duplicate statements cannot inflate score (prior fix retained).
- Ground video: all six scene/caption/chip combinations inspected at 2,12,20,29,37,46 seconds, each exactly one active scene/caption/chip.
- Three-state comparison: latest opened state takes precedence; states explicitly not chronological transformations. Concept highlights verified amber.
- Responsive: ground at390 (scrollWidth380) and1000 (990), classification at390 (380) and1280 (1270), no horizontal page scroll. CSS art and captions visually checked. No warning/error console entries in the isolated previews.
- Standalone preview is prose/diagram preview; interactive React checks use the isolated student reader.
- Production web Vite build with scoring fix: PASS, built in8.90s.
- Teacher science/art review and physical-phone review: NOT DONE. Flutter layout/interaction compatibility: NOT VERIFIED.

- Sanitizer comparison: all elements/attributes/class tokens preserved, classification374 elements and ground479. Boolean open and insignificant class whitespace normalized; React slot children excluded.
- Existing local API checkout npm test -- --runInBand --forceExit:22 suites/191 tests PASS; checkout is older than this content PR. Actual live curriculum validator checks directly validate the new content.
- Current GitHub main scripts/audit-school-lesson.js with its curriculumService.js: RESULT PASS, zero warnings for both lessons,12 interactive types each.
- Public reader verified after publication: correct titles, six video scenes/captions, ground's three book figures,2 explicit timed-game start buttons and2,400-character writing field. Live pause toggles open and all six scene animations become paused. No live learner answers submitted.
