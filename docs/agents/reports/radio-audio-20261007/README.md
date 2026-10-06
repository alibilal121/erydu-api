# Radio audio — 2026-10-07

80 exact transcript lines across 16 episodes were generated with the official ElevenLabs API, eleven_multilingual_v2, normal speed (1.0), mp3_44100_128. The owner approved the initial eight audition clips; those files were reused.

Credits: 1,777 estimated; 713 reported by response headers and reconciled with subscription usage; 15,937 remaining after generation.

All 80 files passed complete FFmpeg decoding, non-silence checks, plausible duration checks, SHA-256 verification and peak sample level below 0 dBFS. Durations and levels are recorded per line in manifest.json. The files are staged only; public media has not been uploaded and the SQL has not been applied. Mandarin was excluded.

native-speaker review: NOT DONE

Arabic, Turkish, Japanese and Korean require native-speaker listening before learner release. Technical checks do not establish pronunciation, accent or transcript fidelity by listening. No failed lines remain; no text was generated twice.

| Locale | Male | Female |
|---|---|---|
| ar | Mazen Lawand | EchoAura |
| en-GB | Daniel | Alice |
| fr-FR | Nicolas Petit | Jane |
| de-DE | Otto | Carola Ferstl |
| es-ES | David Martin | Lydia |
| tr-TR | Bir Pare Sound | Gökçe Deniz |
| ja-JP | Otani | Kyoko |
| ko-KR | KKC HQ | Anna Kim |

The English café customer Sam has a male avatar; the attendant has a neutral chef avatar and uses Alice, keeping the two speakers distinct. Other chef roles use the male voice opposite female customers.

The 80 fixed-id UPDATE statements are idempotent and change audio_url only. Apply only after native review and upload approval. URLs in the migration are planned destinations, not claims of existing public files.

Validation: 71 Jest suites / 432 tests passed in an isolated archive of source commit 5b78176c573db8205d171b651388d7766e073c66. The requested source branch head 4c784aeb6b77082953d8c88cecbd35ef4dfe315e adds only the radio transcript CSV; application code is unchanged. No database connection or migration application was run. No merge or main push was performed.
