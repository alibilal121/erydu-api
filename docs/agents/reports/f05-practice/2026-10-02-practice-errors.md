# f05-practice practice endpoint error-handling review

Date: 2026-10-02
Issue: alibilal121/erydu-api#94
Scope reviewed: `routes/practiceRoutes.js`, `routes/speakingRoutes.js`, `routes/adminSpeakingRoutes.js`, `routes/adminRoleplayRoutes.js`, `routes/adminRadioRoutes.js`

## Findings

### 1. Internal database errors are returned to clients
- Files/locations:
  - `routes/practiceRoutes.js:46-49, 87-90, 125-128, 156-158, 201-203`
  - `routes/speakingRoutes.js:38-41, 74-76, 116-119, 143-145, 170-172`
  - `routes/adminSpeakingRoutes.js:38-40, 68-70, 130-133`
  - `routes/adminRoleplayRoutes.js:16-18, 41-43, 61-63, 93-95, 111-113, 131-133`
  - `routes/adminRadioRoutes.js:37-39, 70-72, 147-149, 190-192, 207-209`
- Evidence: catch blocks serialize `e.message` directly as `{ error: e.message }`.
- Risk: SQL, filesystem, or library details can be exposed to learners/admins and become an information leak.
- Suggested fix: return a stable public error code/message, log the original error server-side with a request correlation id, and keep detailed errors out of JSON responses.

### 2. Speaking submission accepts unbounded / untyped duration
- File/location: `routes/speakingRoutes.js:67-96`
- Evidence: `durationMs` is inserted using `durationMs || 0` with no type, range, or upper bound validation.
- Risk: malformed values can reach the database and clients can submit unrealistic recordings.
- Suggested fix: require a finite integer in a bounded range (for example 0–300000 ms), reject anything else with HTTP 400, and preserve the existing field/endpoint contract.

### 3. Prompt detail and submit do not enforce publication or course entitlement
- File/location: `routes/speakingRoutes.js:47-96`
- Evidence:
  - `GET /speaking/prompts/:id` selects by id only; it does not require `is_published = TRUE`.
  - `POST /speaking/prompts/:id/submit` selects by id only; it does not verify the prompt is published or belongs to an active course for the current user.
- Risk: authenticated users may retrieve or submit against unpublished prompts or prompts outside their entitled course.
- Suggested fix: join/verify the prompt's course against the user's active course/entitlement and require publication before returning or accepting it. Return 404 for inaccessible prompts to avoid revealing existence.

### 4. Admin radio episode replacement deletes all lines before reinserting
- File/location: `routes/adminRadioRoutes.js:158-180`
- Evidence: when `req.body.lines` is an array, the handler executes `DELETE FROM radio_lines WHERE episode_id = ?` and then inserts the replacement list.
- Risk: a malformed payload or a later insert failure can remove existing lines; the endpoint also treats an empty array as an intentional wipe without an explicit confirmation.
- Suggested fix: validate the full line payload before deletion, distinguish “no change” from “replace with empty”, and keep the replacement inside the transaction with a clear error path. Consider an explicit replace flag for destructive replacement.

### 5. Admin radio delete does not report not-found
- File/location: `routes/adminRadioRoutes.js:196-204`
- Evidence: the handler deletes by id and always returns `{ success: true }` without checking `affectedRows`.
- Risk: callers cannot distinguish a successful delete from a missing episode; repeated or mistyped deletes appear successful.
- Suggested fix: check `affectedRows` and return HTTP 404 when no episode was deleted.

### 6. Admin roleplay tier delete does not report not-found
- File/location: `routes/adminRoleplayRoutes.js:116-123`
- Evidence: the handler deletes by id and always returns `{ success: true }` without checking `affectedRows`.
- Risk: the admin UI cannot detect stale ids or already-deleted tiers.
- Suggested fix: check `affectedRows` and return HTTP 404 when no tier was deleted.

### 7. Reported ffmpeg in-place-edit failure was not reproducible from the reviewed files
- The five requested route files do not invoke ffmpeg directly.
- The error-handling review therefore could not confirm the source of the reported “cannot edit existing files in-place” failure.
- Suggested follow-up: inspect the upload/media transcoding service and its temporary-file naming/overwrite logic, then add a focused report or test there.

## Checks
- `not run` — repository tests.
- `not run` — API integration tests.
- `not run` — live/API requests.
- `not run` — ffmpeg execution.
