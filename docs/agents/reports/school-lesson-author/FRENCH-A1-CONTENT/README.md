# French A1 authored draft

Original Daybook content based on the approved French beginner syllabus in PR #196.
12 units, 48 lessons, 504 exercises, 187 vocabulary entries, 12 guidebooks and 12 transfer dialogues.
English/Arabic support and French target titles are separate. Recordings remain empty by owner instruction.

## Rebuild and check
```sh
python3 docs/agents/reports/school-lesson-author/FRENCH-A1-CONTENT/build_french.py
python3 docs/agents/reports/school-lesson-author/FRENCH-A1-CONTENT/check_french.py
node scripts/audit-course-draft.js docs/agents/reports/school-lesson-author/FRENCH-A1-CONTENT/french-a1-content.json
```

Integrity checks pass: unique IDs and vocabulary strings, existing answer choices, no duplicated choices or direct hint leakage, required bilingual examples, 260 retrieval exercises and balanced true/false answers.
The official audit reports 96 R5 failures, all missing listening audio, and zero warnings. These are accepted blanks, not a passed audio audit.

## French-specific content
Age with avoir; s'appeler and être; tu/vous; possessives and noun gender; written plural and adjective agreement; regular -er verbs and aller/faire; reflexives; c'est/ce sont and il y a; partitives and negation; café requests; au/à la and polite directions; colour agreement; futur proche; pouvoir/savoir; jouer à/de; avoir mal à; devoir/il faut; two taught avoir passé composé forms.
Examples retain accents and apostrophes. Speech locale is fr-FR.

## Release limits
This is an authored draft, not a complete certified French A1 course.
- Independent native French, CEFR and Arabic reviews: not verified.
- Comprehensive coverage of syllabus ranges, including all numbers 0–100 and time/calendar language, needs reconciliation. The draft currently teaches selected examples.
- 187 entries obey the 10+4+3 introduction caps; the plan's larger vocabulary-count target remains unresolved. Article variants can represent the same noun concept; 187 entries is not a claim of 187 independent lemmas.
- Grammar ambiguity and dialogue transfer vocabulary need review.
- No audio generated; source licences and listening quality are not verified.
- Web/app completion and learner playback: not verified.
- Publication remains off until review; only the owner merges.

The row-preparation script converts guidebook objects to the reader contract and retains Arabic examples. It does not write data or publish.
Audio handoff: [issue #199](https://github.com/alibilal121/erydu-api/issues/199); the existing queue must be expanded for French after content review.

## Import result
Imported into the live database as an unpublished Admin draft (is_published=0); audio empty. Backup: /path/to/local/workspace/backups/french-draft-20261003T201400Z/french-draft-before.json. Read-back verified 12 units, 48 lessons, 504 exercises, 187 vocabulary entries and 12 guidebooks; all 187 vocabulary entries have Arabic example translations, and all 12 guidebooks have Arabic grammar/phrases. No existing course or learner progress was changed. This does not constitute native review or learner publication.
