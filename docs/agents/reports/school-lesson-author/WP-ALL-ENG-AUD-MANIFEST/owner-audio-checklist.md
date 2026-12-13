# Course audio checklist and owner handoff

WP: WP-ALL-ENG-AUD-MANIFEST; issue #245.
Author: school-lesson-author; 2026-10-04.
No audio was generated, purchased, replaced or attached.

## 1. Regenerate a current checklist on the server
Run after logging in as eryducom:
```sh
cd ~/apps/erydu-api
/opt/alt/alt-nodejs22/root/usr/bin/node ~/tools/course-audio-manifest/scripts/export-course-audio-manifest.js --out "$HOME/audio-check-$(date -u +%Y%m%dT%H%M%SZ)"
```
The tool is installed outside the running API checkout. It uses the existing API database configuration normally, without printing or copying secrets.
Database reads run in one consistent READ ONLY transaction. It reads only curriculum tables; never learner submissions, progress or accounts.
The output folder must be new; earlier reports are never overwritten. No --apply or database-write mode exists.

Latest verified output: /path/to/local/workspace/audio-check-20261004T114500Z/

## 2. Download the lists to your Mac
Run in a local Mac terminal, not inside the server SSH session:
```sh
scp -P 7822 -r eryducom@nl1-cl8-ats1.a2hosting.com:/path/to/local/workspace/audio-check-20261004T114500Z ~/Downloads/
```
Open CSV files as UTF-8 to retain Arabic, accents and Asian scripts.
- record-once.csv: one row per distinct target text + speech locale needing at least one recording slot. Start here.
- all-recordings.csv: also includes texts whose current slots already contain stored static URLs, useful if replacing old voices.
- by-language/: nine individual lists for ar, zh-CN, en-US, es-ES, tr-TR, fr-FR, de-DE, ja-JP and ko-KR.
- missing-slots.csv: every exact place needing the recording, including source ID, role, table, field, option index and recording key.
- needs-review.csv: support-language answer choices and uncertain transcripts; do not generate these under the target language by assumption.
- manifest.json: exact canonical Unicode text, all references, current URLs and unsupported example-field notices.
- summary.json: counts only.

CSV formula protection may prefix spreadsheet-looking text with an apostrophe. The JSON retains exact source text. Do not record an added protection apostrophe.

## 3. Record the exact text and name the file
Use the locale and text columns; record the target words/sentences, not the interface translation.
Keep recording_key and suggested_filename unchanged. The hash joins one recording to repeated uses, while keeping different locales separate.
Example actually present in this report:
- locale: es-ES
- text: hola
- filename: es-ES/6b9ca09664e24364b046ea50f43fe7c54cba29fb1d5203a1fcc1526f15ab52b9.mp3
- referenced by seven slots.

This naming scheme is a suggestion for new files, not a statement that any recording exists.
Use your chosen good-quality source with permission to reuse its output. Listen to the final file for pronunciation, clipping, completeness and unwanted silence.
No Plus subscription, free generation quota, licence or existing voice quality is certified by this exporter.

## 4. Put files in the server media folder
Create a local folder named course-recordings. Inside it, use the locale folders and suggested MP3 filenames from the CSV.
Then, from your Mac terminal:
```sh
scp -P 7822 -r ./course-recordings eryducom@nl1-cl8-ats1.a2hosting.com:/path/to/local/workspace/apps/erydu-api/public/uploads/audio/
```
The verified upload route stores audio under that public/uploads/audio folder and serves it through /api/uploads/audio.
The URL for the example filename would be:
```text
https://realtime.erydu.com/api/uploads/audio/course-recordings/es-ES/6b9ca09664e24364b046ea50f43fe7c54cba29fb1d5203a1fcc1526f15ab52b9.mp3
```
That example URL has no new file yet. Open your actual uploaded URL and listen before marking it reviewed.
Alternatively, an authenticated admin upload uses POST /api/admin/upload with multipart field file, and returns its own filename/URL. The routes/index.js mount and server /api prefix were read; an admin login and 2FA are still required. Never paste credentials into a report.

## 5. Attach the URL to its exact slots
Uploading a file alone does not link it to a lesson. Fill new_audio_url, pronunciation_reviewed, reviewer, provenance and reuse_rights in the recording CSV.
Give that filled CSV and the manifest to the audio handoff agent so it can prepare a backed-up, stale-source-checked attachment batch. Existing audio must not be erased simply because another slot is missing.

The verified destinations are:
| Role | Destination |
| --- | --- |
| Vocabulary word | vocabulary.audio_url on source_id |
| Listening / exercise prompt / speaking example | exercises.audio_url on source_id |
| Speaking reference prompt | speaking_prompts.example_audio_url |
| Story line | story_lines.audio_url |
| Radio line | radio_lines.audio_url |
| Tapped target option | exercise metadata.option_audio entries, preserving the other metadata |

Option record example; merge this into the existing metadata, not replace the whole object:
```json
{
  "lang": "es-ES",
  "option_audio": [
    {
      "text": "hola",
      "lang": "es-ES",
      "audio_url": "https://realtime.erydu.com/api/uploads/audio/course-recordings/es-ES/6b9ca09664e24364b046ea50f43fe7c54cba29fb1d5203a1fcc1526f15ab52b9.mp3",
      "reviewed": true
    }
  ]
}
```
Current web option playback requires one reviewed record for every eligible target option and explicit metadata.lang. The report can inherit an existing course locale for organization, but that alone does not activate playback.
Matching uses only the target-language column. Support-language options need their own audio policy/locale and remain in needs-review.csv.
Repeated identical target tiles share one record. Case, accents, canonical answers and original pair IDs remain unchanged.
Vocabulary example sentences currently have no separate verified example-audio field. Do not put a sentence recording into the word's audio_url.
No speaking-prompt update endpoint was verified. The radio episode route replaces all lines if lines is supplied. The exercise PUT route replaces options and metadata even when omitted. Therefore do not send a partial audio-only PUT to those endpoints; the attachment agent must preserve complete current records or use a field-specific guarded update.
Flutter option-audio playback is unfinished, and device playback of model recordings remains unverified. A recording does not implement pronunciation grading.

## Verified result and limits
Latest server snapshot:
- Nine current courses; 24,186 reference slots.
- 3,178 distinct resolved target text/locale pairs; 3,054 have at least one missing slot.
- 16,647 slots need a recording or option-record review.
- 5,592 slots require text/language review (including support-language choices).
- 1,947 slots have stored static URLs; their availability, voice quality and reuse rights were not checked.
- Includes 2,160 vocabulary word slots, 938 listening prompts, 623 exercise speaking examples, 820 other exercise prompts, 19,616 option references, six speaking references, ten story lines and thirteen radio lines.
- No learner tables accessed; no course DB writes, generation, billing or API restart.
- 18 focused Jest tests passed. API regression run: 22 suites, 191 tests passed. Server syntax checks and the actual read-only export passed; nine per-language CSVs verified.
- Final presentation-only sort and CSV additions were followed by the 18 focused tests and a fresh actual server export.
- Recording URL checks are format checks only. No URL was fetched or auditioned. Full clip production, vocabulary example playback, pronunciation grading, authenticated gameplay and mobile release are not verified.
