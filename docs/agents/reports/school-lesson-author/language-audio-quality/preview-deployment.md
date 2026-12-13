# Audio preview deployment — 2026-10-03

Owner instruction: deploy finished work so it can be seen; request help only for unavailable dependencies.

## Visible result
https://realtime.erydu.com/media/language-audio-preview/
The page contains nine original audition scripts, nine audio players and download links. English and Arabic labels explain that the set is an audition, not nine completed courses. Pronunciation, dialect and transcript fidelity remain unverified.

Published only `index.html` and the nine existing checked MP3 files. The learner site, API runtime, database, course audio URLs and existing assets were not changed.
Backup/state record: `/path/to/local/workspace/backups/audio-preview-20261003T141250Z`.
The preview folder did not previously exist. Its backup record documents that state; rollback is to move this newly created preview folder out of the media directory.
All ten public files returned HTTP 200 and their SHA-256 hashes matched the staging files exactly.
Actual browser playback and mobile layout were not verified.

## Production queue
A new read-only export of existing speaking targets confirmed:
- `english-essentials`: 187 missing recordings, existing locale `en-US`.
- `spanish-explorer`: 60 missing recordings; planned Spain locale `es-ES`.
- 247 exercises, with normal (1.0) and slower (0.8) request variants: 494 items.
- Deduplication: 466 distinct request fingerprints and 9,916 characters.
- Google Chirp 3 HD dry-run estimated list-price synthesis cost: approximately $0.2975, with no free allowance assumed. This is not a charge or a budget for all future courses.

The queue is `missing-speaking-queue.json`. Text comes directly from existing speaking correct_answer fields; no learner data or credentials are included.
The generator now accepts the existing American-English locale, preserving course metadata instead of forcing the British-English audition dialect. Source IDs are retained in generated manifests for later exercise-to-file linking.
Spanish database locale metadata was not changed. Final production still needs transcript/pronunciation review.

## Access and checks
Fresh server configuration presence checks found no GOOGLE_TTS_API_KEY, GOOGLE_CLOUD_API_KEY, ELEVENLABS_API_KEY or AZURE_SPEECH_KEY. No credential values were printed.
Google account configuration cannot be performed through the current connected tools. The owner subsequently instructed: no further billing. The earlier request to enable Google billing is withdrawn. Billable execution is disabled in the generator before any API request. No account configuration or additional spending is authorized.
No full-course synthesis ran; no subscription, trial or paid account was activated.

Verification:
- Preview build: nine audio players.
- Public delivery: ten HTTP 200/hash matches.
- Read-only speaking queue export: 247 exercises / 494 requests.
- Production dry run: 466 unique requests.
- Python safety tests: 11 passed.
- Python compilation and exporter Node syntax: passed.
- API regression check: 21 suites / 173 tests passed.
- Native/audio-content review, live Google call, full-course generation, course audio deployment, browser playback and mobile layout: not run / not verified.

Existing live API commit remains `615ddc2627001a6c59d57922cc92164c361d1313`; existing live learner web commit remains `8f316f285fe02e3db3ec3801a3662ef6399cf4f2`. No merge performed.
