# English story dialogue audio

Each story line has its own static MP3 in story_lines.audio_url. The React reader plays one line at a time and highlights it. It has no full-story audio player or visible speaker labels.

seed/english-story-voices.json records the exact text, character identity, preset voice, generation status, and successful job ID. The two Saras in unit 1 have separate identities and distinct female voices. Sara uses Ainsley, Lina uses Brielle, and Omar uses Grady. These characters are cast as adults; this release has no speaking children or older characters. Future characters must have an explicit gender and age group and an auditioned suitable voice.

Units 1–6 have complete dialogue audio: 58 clips total. Units 7–10 have 44 pending lines. Both connected accounts' available audio credits were used; the second account generated 47 new clips for exactly 10 credits. Never attach another speaker's clip or invent a URL for a pending entry.

Earlier full-story Grady takes remain archived as source assets. These ten unit stories have null story-level audio_url. The original full-story unit 3 submission timed out after charging; its outcome remains unknown and must not be retried automatically.

Dated migrations attach line recordings safely. Seed inserts accept optional line.audio_url and update an existing recording only when the exact dialogue text matches. Course access, translations, quiz grading, and reading progress are unchanged.

Validation: all new clips decoded with ffmpeg; the final audit verified exact text, voice-manifest and database URLs, and matching live/source files for 58 recordings; 26 API suites / 201 tests passed. React playback, line switching, automatic end-state reset, and the absence of speaker labels were verified in the live browser. Backups and validation logs are under /path/to/local/workspace/story-second-account-backup-20261005.
