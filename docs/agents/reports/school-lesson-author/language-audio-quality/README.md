# Language course audio quality — 2026-10-03

## Actual result
Nine original audition recordings were generated through the connected Higgsfield ElevenLabs adapter: Arabic, Mandarin Chinese, British English, Spain Spanish, Turkish, French, German, Japanese and Korean. All nine completed and were downloaded to server staging at `/path/to/local/workspace/language-audio-auditions-20261003/`. The set consumed 3.45 existing credits; remaining balance was 6.55. No subscription or trial was started.

These are auditions, not completed course audio. No live course audio URLs, database rows, learner progress or existing media were changed. No merge was performed.

## Provider choice
Google Chirp 3 HD is the preferred production candidate because its official documentation covers all nine required locales, language-specific voices, pace control and pronunciation controls. This is a documented feature comparison, not a claim that Google won a listening test.
ElevenLabs is the available audition candidate. The adapter does not disclose its underlying ElevenLabs model version; the recordings must not be described as the latest v4 output or as native-accent approved.
Azure neural/HD and Seed Audio were researched as alternatives. No alternative-provider synthesis was run in this change.

Sources:
- [Google language availability and controls](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)
- [Google REST synthesis](https://docs.cloud.google.com/text-to-speech/docs/reference/rest/v1/text/synthesize)
- [Google pricing](https://cloud.google.com/text-to-speech/pricing): Chirp 3 HD list price $30/million characters; eligible free allowance not assumed.
- [ElevenLabs models](https://elevenlabs.io/docs/overview/models)
- [Azure language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support)
- [Seed Audio](https://seed.bytedance.com/en/seedaudio1_0)
- [Higgsfield terms](https://higgsfield.ai/terms-of-use-agreement), section 4.4: provider does not claim ownership of output or restrict commercial use. This does not certify every third-party rights question.

## Technical checks
All nine generated files contain one mono MP3 stream at 44,100 Hz, approximately 128 kbit/s. Complete FFmpeg decoding passed. Durations are 8.91–12.83 seconds. Measured maximum sample levels are -1.3 to -0.4 dBFS.
Hashes, file sizes, codec, duration and level measurements are recorded in `technical-qa.json`.
These measurements do not establish native pronunciation, transcript fidelity, perceptual quality, dialect consistency or a lossless source master. Those remain NOT VERIFIED.
The adapter supplied MP3 only. Upsampling or re-encoding those files cannot create a genuine lossless master.

## Production tooling
`scripts/check-language-auditions.py` downloads only the authorized generation CDN outputs, checks the encoding, decodes each file, records levels and hashes, and leaves the results in staging.
`scripts/generate-language-audio.py` implements the Google REST production candidate:
- Default dry run, with character count and an approximate list-price estimate.
- API keys are read silently from existing environment variables; never printed or written to a manifest.
- Exactly matched language/voice selection, confirmed against the provider's available-voice list before synthesis.
- UTF-8 request limits and an explicit character cap.
- 16-bit PCM WAV masters at the provider's actual sample rate; 192 kbit/s MP3 delivery files derived from those masters.
- Hash-based duplicate detection and checked resume.
- Sequential submission, bounded retries for 429/5xx, and stop on ambiguous network outcomes.
- No database connection, course publication or replacement of live audio.
- A manifest includes transcript, locale, voice, pace, hashes and review status.
Pace controls are documented Preview functionality. They require a real provider integration test before production use.

The example Google queue contains the same nine original audition texts. Its dry run reported 929 unique characters and approximately $0.0279 before any eligible free allowance. This estimate is not the budget for full course production.
A production queue must be built from reviewed target-language transcripts. Listening-answer fields must not be treated automatically as transcripts.

## Current platform gaps
The earlier read-only live inventory found 187 English and 60 Spanish speaking exercises without audio URLs (247 total). Chinese speaking had 88/88 URLs. Listening URLs were present for 83 Chinese, 219 English and 60 Spanish exercises; nonempty URL presence does not establish that every URL plays correctly.
Vocabulary audio URLs were present for 150 Chinese, 604 English and 144 Spanish entries. Existing recordings' provider provenance and licences were not verified.
Arabic and Turkish have empty live course shells; French, German, Japanese and Korean have no published course. A nine-language audition set does not create these courses.
Spanish speaking locale metadata also needs correction; it was not changed in this audio branch.

## Blockers and next production step
Existing server configuration checks found no Google, Azure, ElevenLabs or OpenAI audio credentials. Higgsfield was the usable connected generation service.
Full-course Google synthesis was NOT RUN. It cannot run until an enabled, credentialed TTS account is available. No account registration, billing activation, payment or purchase was performed.
Native review and transcript/dialect checks are still required before replacing learner-facing audio. No audition is labelled native-approved.
Production requires normal and slower learner recordings, exact target-language transcripts, versioned assets, provenance and a tested delivery/release manifest.

## Verification
- Nine generation jobs: completed.
- Nine files: downloaded, full decoding passed, metadata/levels/hashes recorded.
- Google queue dry run: passed.
- Ten Python safety tests: passed, including missing credentials making zero API calls.
- Python compilation: passed.
- API regression suites on this branch: 21 suites, 173 tests passed, using the server's Node 22 runtime.
- Live Google API call, native listening review, full-course synthesis, learner playback, mobile playback and course deployment: NOT RUN / NOT VERIFIED.

## Owner update and visible deployment
The owner subsequently instructed: no further billing. Billable synthesis is now blocked before any API request, even with credentials. The previous Google account/billing setup request is withdrawn. No further credits were spent in this continuation.
Live preview: https://realtime.erydu.com/media/language-audio-preview/ . See preview-deployment.md for the backup, ten public-file hash checks and the 247-exercise normal/slow production queue. Eleven Python safety tests passed, including the no-billing guard with a configured test credential.
