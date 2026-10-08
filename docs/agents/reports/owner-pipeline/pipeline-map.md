# Owner-pipeline map

Agent: owner-pipeline

## Status

Repository-only map built from `main`. Live server state, media files, database contents, and runtime execution are not verified.

Clip-source licence status: **licence not verified** unless a repository record explicitly establishes rights. The application requires a rights value (`own`, `permission`, `cc`, or `other`) before a video can be created.

## Source → playable clip

1. **Source is selected in the Hear-it admin flow**
   - A video is either a YouTube source or an uploaded media source.
   - `services/clips/clipService.js` accepts `source: youtube|upload`.
   - YouTube URLs are normalized to an 11-character video ID.
   - Upload sources must use a `/media/…` path or an HTTPS URL.
   - Rights are mandatory: `own`, `permission`, `cc`, or `other`.
   - The service creates new videos as `draft`, even if a caller asks for `published`, until subtitle lines exist.

2. **Media location / video record**
   - For uploads, the application stores a `media_url` reference; the documented Hear-it guide says uploaded MP4/WebM files are stored under `/media/video`.
   - The admin pipeline route also uses the server path `/home/eryducom/realtime.erydu.com/media/video`.
   - For YouTube, `youtube_id` is stored and `media_url` is null.
   - Exact live file placement and the actual downloaded/generated media are **not verified**.

3. **Subtitle import**
   - SRT/VTT content is parsed by `services/clips/subtitles.js` through `clipService.importSubtitles()`.
   - Imported cues are validated for timing and text; lines longer than 60 seconds are skipped by the lenient import path.
   - `clip_segments` stores start/end milliseconds, text, translation, romanization, and normalized search columns.
   - Import is transactional.

4. **Subtitle editing**
   - `saveSegments()` updates/inserts/deletes segment rows transactionally.
   - Each line is indexed into `text_norm` and `text_compact` using `services/clips/text.js`.
   - Lesson exercises keep a snapshot of the clip line, so later library edits/deletion do not break the lesson snapshot.

5. **Publish gate**
   - A video can only be changed to `published` after at least one `clip_segments` row exists.
   - Public clip APIs only expose published videos/segments.
   - The repository guide documents the learner flow as search → select a timed line → play the media from its start/end interval.

6. **Learner playback/search**
   - `routes/clipRoutes.js` exposes public language, search, and segment/context endpoints.
   - `services/clips/clipService.js` joins `clip_segments` to `clip_videos`, filters to published status, and returns media metadata plus timing.
   - `services/clips/text.js` provides language-aware normalized search and highlight ranges.
   - The repository documentation reports that playback stops at the sentence end; that report is repository documentation, not a fresh runtime verification.

## Pipeline scripts

The admin pipeline route references these server-resident scripts:

- `/home/eryducom/clip_pipeline.sh` — YouTube discovery/verification/add phases.
- `/home/eryducom/clip_pipeline_sources.sh` — Internet Archive discovery/verification/add phases.

The route also references server-resident state/config files:

- `/home/eryducom/clip_candidates.txt`
- `/home/eryducom/clip_verified.txt`
- `/home/eryducom/clip_ia_candidates.txt`
- `/home/eryducom/clip_ia_verified.txt`
- `/home/eryducom/.clip_pipeline.log`
- `/home/eryducom/.clip_sources.log`
- `/home/eryducom/clip_pipeline.conf`

Those server-resident scripts/files are **not repository files in the inspected tree**, so their implementation and runtime behavior are **not verified**.

The admin route starts a selected script phase with `/bin/bash <script> <phase>` and imposes a 30-minute process timeout. This is server behavior inferred directly from the repository route; it was not executed in this run.

## Server dependencies (names only)

- MySQL / MariaDB via `config/database.js`
- `clip_videos` table
- `clip_segments` table
- server media directory `/home/eryducom/realtime.erydu.com/media/video`
- YouTube
- Internet Archive
- `/bin/bash`
- `/usr/bin/du`
- `/bin/df`
- server-resident `clip_pipeline.sh`
- server-resident `clip_pipeline_sources.sh`

## Gaps and risks

1. **Server-script boundary** — `routes/adminClipPipelineRoutes.js` references pipeline scripts outside the repository. Exact source code, flags, licence checks, and idempotency are **not verified**.
2. **Rights evidence** — the API requires a rights category, but the repository does not establish the licence of each external clip source. Clip-source licence is therefore **licence not verified** unless documented separately.
3. **Media existence** — repository code references `/home/eryducom/realtime.erydu.com/media/video`, but the actual files are unavailable here. **Not verified.**
4. **Publish scheduler relationship** — `publish-scheduler.js` only updates due `school_lessons` rows. It does not reference `clip_videos` or `clip_segments`. Whether another lesson-import/snapshot path connects a clip to a scheduled lesson is **not verified**.
5. **Orphan pruning risk** — the admin route can identify MP4 files not referenced by `clip_videos` and can delete them when `dry_run=false`. The repository agent policy requires proposals/dry runs and owner approval; no pruning was performed.
6. **Pipeline write path** — the F13 guide records the preferred internal write path as `POST /api/internal/clips`, but the inspected clip service/admin route does not establish that endpoint. The actual pipeline write path is **not verified**.

## publish-scheduler.js question

**Is the `publish-scheduler.js` path correct for Hear-it clip publishing? Not verified.**

Current repository evidence shows `publish-scheduler.js` selects draft `school_lessons` with due `scheduled_publish_at` and changes them to `published`. It does not query or update `clip_videos` or `clip_segments`.

Next owner-pipeline run should inspect the lesson clip-snapshot/import path and determine whether a Hear-it clip ever needs the scheduler. If a bridge is missing and belongs outside `scripts/**`, open an issue for the responsible owner rather than editing their files.

## Safety / verification notes

- No server, database, media, script execution, deploy, merge, approval, or publish action was performed.
- No clip source licence was independently verified.
- This document is a proposal/report based on repository inspection.
