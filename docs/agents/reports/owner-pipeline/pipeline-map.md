# Pipeline map — owner-pipeline

Agent: owner-pipeline
Repository: alibilal121/erydu-api
Status: repository-only proposal; server, media, app, database, runtime behavior, and clip-source rights are not verified.

## End-to-end path

### 1. Source discovery
- YouTube: the admin pipeline route maps the phase youtube:discover to the server script /home/eryducom/clip_pipeline.sh.
- Internet Archive: the route maps archive:discover to the server script /home/eryducom/clip_pipeline_sources.sh.
- Candidate lists: YouTube /home/eryducom/clip_candidates.txt; Internet Archive /home/eryducom/clip_ia_candidates.txt.
- Licence: licence not verified.
- The repository does not contain the server-side shell scripts, so discovery behavior and source filtering are not verified.

### 2. Source verification
- YouTube verification phase: youtube:verify, executed by /home/eryducom/clip_pipeline.sh.
- Internet Archive verification phase: archive:verify, executed by /home/eryducom/clip_pipeline_sources.sh.
- Verified lists: YouTube /home/eryducom/clip_verified.txt; Internet Archive /home/eryducom/clip_ia_verified.txt.
- Licence: licence not verified.
- The feature guidance requires declared usage rights before adding clips; no source-by-source rights records are present in the inspected repository files.

### 3. Clip creation / add phase
- YouTube add phase: youtube:add.
- Internet Archive add phase: archive:add.
- The route starts the selected script with the phase argument and records running PID/start time.
- The scripts are launched with /bin/bash; execution is server-side and not available in this repository.
- The exact conversion, naming, metadata, and database-write steps are not verified.

### 4. API/admin control plane
- File: routes/adminClipPipelineRoutes.js.
- Authentication/authorization: auth and admin middleware are applied to the router.
- Status reads candidate/verified list counts, published counts from clip_videos, media storage snapshot, and running processes.
- Config file: /home/eryducom/clip_pipeline.conf.
- Logs: YouTube /home/eryducom/.clip_pipeline.log; Archive /home/eryducom/.clip_sources.log.
- Start/stop: allowed phases are discover, verify, add for YouTube and Internet Archive; process timeout is 30 minutes.
- Prune compares clip_videos.media_url references with MP4 files under /home/eryducom/realtime.erydu.com/media/video.
- Prune defaults to dry run because dry_run is true unless explicitly set to false; deletes orphan MP4 files only when non-dry-run is requested.
- Risk: the non-dry-run prune path is destructive and depends on server/database state; not verified.

### 5. Storage and playback records
- Media directory referenced by the route: /home/eryducom/realtime.erydu.com/media/video.
- The route reads clip_videos.media_url to identify referenced media files.
- The Hear-it feature guide identifies the main tables as clip_videos and clip_segments (migration 013 / PR #25 reference).
- A playable clip therefore appears to require a media file in the media directory or an external media URL, a clip_videos row with a usable media_url, and any related clip_segments row(s) needed by the client contract.
- Actual playback URL resolution, caption/subtitle linkage, and client behavior are not verified from this repository.

### 6. Publishing relationship
- File: publish-scheduler.js.
- It queries and updates school_lessons rows whose scheduled_publish_at is due.
- It does not reference clip_videos, clip_segments, the clip pipeline scripts, or the media directory.
- Question for owner: is the publish-scheduler.js path correct for the intended clip-publishing workflow? not verified.

## Server dependencies (names only)
- Node.js
- Express
- MySQL via mysql2
- Bash
- /usr/bin/du
- /bin/df
- YouTube source tooling (exact command not verified)
- Internet Archive source tooling (exact command not verified)
- Media filesystem under /home/eryducom/realtime.erydu.com/media/video

## Gaps and risks
- /home/eryducom/clip_pipeline.sh: repository does not include this script; source discovery, verification, download, conversion, and add semantics are not verified.
- /home/eryducom/clip_pipeline_sources.sh: repository does not include this script; Internet Archive handling is not verified.
- routes/adminClipPipelineRoutes.js: writeConfig edits a server config file; changes are outside this agent's repository-only scope and are not verified.
- routes/adminClipPipelineRoutes.js: /prune can delete MP4 files when dry_run=false; requires explicit owner review and live backup policy.
- routes/adminClipPipelineRoutes.js: storage snapshot depends on live filesystem commands and a live database query; not verified.
- docs/agents/feature-agents/f13-hear-it.md: only add clips with declared usage rights; current source licence state is licence not verified.
- publish-scheduler.js: lesson publishing is separate from clip pipeline paths; linkage is not verified.
- clip_videos / clip_segments: exact schema, required fields, indexes, and client playback contract are not verified from the inspected files.

## Scope and ownership
- This report is within the common report path docs/agents/reports/owner-pipeline/**.
- Code outside scripts/** belongs to its owning feature/code agent; open an issue for f13-hear-it or owner-api rather than changing those files.
- Any future script proposal must be dry-run by default, use an explicit apply flag, state source licences, and mark the commit [RISKY] plus Agent: owner-pipeline.