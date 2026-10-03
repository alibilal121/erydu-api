# OpenAI-only audio continuation — 2026-10-03

The owner chose OpenAI voices only and stopped the local Chatterbox/Kokoro route. No local-model recordings were deployed. The existing Ainsley auditions are historical comparisons, not an approved production voice choice now.

## Work completed
- Prepared an offline OpenAI recording plan with exact source references and normal/slow variants.
- Candidate model: `gpt-4o-mini-tts`; candidate voices: Marin and Cedar. Neither is certified for these courses yet.
- 918 unique recording requests map to 1,930 source references: 370 English, 96 Spanish and 452 Turkish requests.
- Exact input characters across unique requests: English 7,162; Spanish 2,754; Turkish 5,708. No cost estimate is inferred from these counts.
- Scope: existing missing English/Spanish speaking audio and all authored Turkish listening/speaking, vocabulary/examples, guidebook phrases/examples and dialogue lines. It excludes other courses and replacement of the full existing audio catalogue.
- Queue construction verifies unique source references, deterministic request hashes and Turkish transcript/answer agreement. Python compilation passed.

## Actual access and audition results
- No OpenAI speech-generation tool is available in this session.
- OPENAI_API_KEY presence checks returned false in the local and server process environments checked. Stored application configuration was not examined; do not interpret this as a complete account/credential audit.
- The official OpenAI.fm UI loaded and accepted Turkish/Marin and short English/Cedar test scripts. Play was attempted. Download waits timed out (15 seconds and 10 seconds); no audio file was obtained and successful generation/playback is NOT VERIFIED. The failure cause is NOT VERIFIED.
- No direct OpenAI API call was submitted, and no billing or subscription was activated. The owner’s no-further-billing instruction remains in force. Provider-side handling of failed demo attempts is not verified.

## Release status
NOT RELEASE READY. No course audio URL, live database, API, web deployment or merge changed in this continuation. The Turkish course remains an unpublished draft with 96 missing-listening failures. Native/level review and database import/playback validation remain pending.

The other five missing languages still have syllabi only. Additional levels and the full course plan are not completed. This recording plan is preparatory work, not generated audio.

Sources: [OpenAI speech guide](https://developers.openai.com/api/docs/guides/text-to-speech), [subscription/API usage distinction](https://learn.chatgpt.com/docs/pricing). OpenAI recommends Marin/Cedar and notes that its voices are optimized for English; every target language requires independent pronunciation review.

API regression verification before push: Node 22 Jest, 21 suites and 173 tests passed. This does not establish generated speech or native pronunciation quality.
