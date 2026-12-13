# Radio audio — 2026-10-07

80 exact transcript lines across 16 episodes were generated with the official ElevenLabs API, eleven_multilingual_v2, normal speed (1.0), mp3_44100_128. The owner approved the initial eight audition clips; those files were reused.

Credits: 1,777 estimated; 713 reported by response headers and reconciled with subscription usage; 15,937 remaining after generation.

All 80 files passed complete FFmpeg decoding, non-silence checks, plausible duration checks, SHA-256 verification and peak sample level below 0 dBFS. Durations and levels are recorded per line in manifest.json. The owner subsequently authorized deployment. All 80 public URLs returned HTTP 200 and matched their SHA-256 hashes. All 80 audio_url updates were committed in one database transaction after backing up the affected rows; a fresh connection confirmed the 80 values across 16 published episodes. Mandarin was excluded.

native-speaker review: OWNER CONFIRMED COMPLETE

The owner confirmed that native speakers approved Arabic, Turkish, Japanese and Korean before database deployment. This is an owner attestation; the agent did not perform native listening review. Technical checks do not establish pronunciation, accent or transcript fidelity by listening. No failed lines remain; no text was generated twice.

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

The 80 fixed-id UPDATE statements are idempotent and change audio_url only. The owner authorized upload and application after confirming native review. Every migration URL was verified publicly against its file hash.

Validation: 71 Jest suites / 432 tests passed in an isolated archive of source commit 5b78176c573db8205d171b651388d7766e073c66. The requested source branch head 4c784aeb6b77082953d8c88cecbd35ef4dfe315e adds only the radio transcript CSV; application code is unchanged. The 80 audio_url updates were applied and verified after the owner authorized deployment. No other radio fields were changed. No merge or main push was performed.
