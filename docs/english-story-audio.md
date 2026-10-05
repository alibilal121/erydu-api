# English story dialogue audio

Each story line has its own static MP3 in story_lines.audio_url. The React reader plays one line at a time and highlights it. It has no full-story audio player.

seed/english-story-voices.json records the exact text, character identity, preset voice, generation status, and successful job ID. The two Saras in unit 1 have separate identities and female voices. Sara uses Ainsley, Lina uses Brielle, and Omar is assigned Grady. These current characters are cast as adults. There are no speaking children or older characters in this release. For future characters, explicitly specify gender and age group and audition a suitable voice; never silently use the adult/default male voice for a child or older character.

Generation is incomplete: unit 1 has eight clips; unit 2 has clips for lines 1, 2, and 4. Remaining 91 lines are marked pending. The current Higgsfield account has zero audio credits. Pending entries must not receive a clip from another speaker or a fabricated audio URL.

Earlier full-story Grady takes are retained as source assets, but these ten new stories have null story-level audio_url. They must not replace character-specific dialogue recordings. One earlier full-story unit 3 submission timed out after charging; do not submit it again without recovering its job outcome.

New dated migrations attach the line recordings safely. Seed inserts accept optional line.audio_url and update an existing recording only when its exact text still matches. Existing course gating, translations, quiz grading, and progress remain intact.

Validation: all 11 clips decoded with ffmpeg, web Vite build passed, 26 API test suites / 201 tests passed. Live browser verified sentence playback, active highlighting, switching between lines, and automatic reset on playback end.
