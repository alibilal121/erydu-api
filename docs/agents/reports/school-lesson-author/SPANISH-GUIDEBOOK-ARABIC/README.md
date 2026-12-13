# Spanish guidebooks: Arabic interface support

The live Spanish course had 12 guidebooks with Spanish-based titles and no Arabic title, grammar explanation, phrase meaning or tips fields. This change supplies original Arabic support and English/Arabic meanings for every existing target phrase. English guidebook titles now come from the existing English unit titles; Arabic titles come from the existing Arabic unit titles. Spanish target phrases are unchanged.

Applied to 12 guidebooks after 22 Jest suites / 176 tests passed. Backup: `/path/to/local/workspace/backups/spanish-guidebook-arabic-20261003T212257Z/spanish-guidebooks-before.json`.

Verified: replay reports zero changes; all 12 rows serialize Arabic titles, grammar and phrase meanings through the live serializeGuidebook helper. English serialization returns English guidebook titles. Example: `Hello and Nice to Meet You — Guidebook` / `مرحبًا وتشرفنا — دليل الوحدة`.

The transactional script refuses changed source grammar, changed target phrases, existing independently authored Arabic fields or an unexpected course/guidebook set. It backs up before writes and touches only guidebooks. IDs, target phrases, English grammar notes, learner progress and audio remain unchanged. Structured phrase arrays add English or Arabic meanings using the existing reader contract.

Source: [Instituto Cervantes grammar scope reference](https://cvc.cervantes.es/Ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm). Arabic explanations and English/Arabic phrase meanings are original; no coursebook exercises copied.

Not verified: independent fluent Spanish/Arabic review, full CEFR coverage, signed-in web guidebook interaction, mobile layout or mobile serialization/playthrough. Audio not generated. The existing live serializer already supports these language fields, so no API restart was required. This does not fill missing vocabulary or exercise-question Arabic support in other tables.

## Vocabulary Arabic support

All 144 existing Spanish vocabulary meanings and example translations now have original Arabic translations, preserving Spanish words/examples and their English meanings. Applied only translation_ar and example_translation_ar after 23 Jest suites / 179 tests passed. Backup: `/path/to/local/workspace/backups/spanish-vocabulary-arabic-20261003T212816Z/spanish-vocabulary-before.json`. Read-only replay reports zero changes; database coverage is 144/144 for both fields. Source guards refuse changed words, English meanings/examples or preexisting Arabic edits.

The updated vocabulary API reader is in PR #194 and is **not deployed**. The live API checkout still contains another task’s uncommitted school changes; restarting it would activate unrelated code. Arabic vocabulary delivery through that endpoint and authenticated learner display are therefore not verified. No claim that database coverage equals delivered UI coverage. Independent fluent review remains not verified.
