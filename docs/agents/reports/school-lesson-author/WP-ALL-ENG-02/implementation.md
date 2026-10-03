# Arabic support storage and reading

WP-ALL-ENG-02, item 5. New nullable vocabulary.translation_ar and guidebook title_ar/grammar_notes_ar/key_phrases_ar/tips_ar columns; information_schema guards allow reruns without changing existing columns. Rollback retains nullable columns as authorized and requires reverting code; schema seeds no course data.

Arabic exercise metadata is read from either JSON text or objects. Only question, hint and feedback are replaced with nonempty Arabic strings; Spanish answers/options/audio locale and original metadata remain untouched. Missing or malformed Arabic falls back to existing English. Both guidebook routes keep the camelCase contract while selecting Arabic fields. Vocabulary lists and SRS meaning cards use Arabic translations consistently for answers/distractors; missing translations use English.

Web guidebook accepts camelCase, snake_case, plain text and JSON sections, reloads on UI lang changes, ignores late prior-language responses, and isolates displayed text direction. Existing Flutter models read selected top-level strings from the API; app rendering and locale-switch caches are NOT VERIFIED and remain a device/reviewer check. No Flutter build/release.

Checks: node --check changed API JS PASS; full npm test 182 passed / 3 failed, 21 suites passed / 1 failed. All 12 new Arabic-support tests passed, including fallback without Arabic and SRS choices. Existing unchanged exerciseBulkSave failures block API merge. Web guidebook normalization checks PASS; production build PASS 10.01s. MySQL migration NOT RUN, live fallback NOT VERIFIED, no live data writes. The original night live authorization has elapsed; live actions OWNER NEEDED. Native Arabic / device G4/G5 review pending; no self-review.

