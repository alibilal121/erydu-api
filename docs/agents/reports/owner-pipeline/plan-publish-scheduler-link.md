# Plan: publish-scheduler-link

Agent: owner-pipeline

## Goal

Resolve the repository-side gap between the Hear-it clip pipeline and `publish-scheduler.js`. The current evidence shows that `publish-scheduler.js` publishes due `school_lessons` rows and does not directly reference `clip_videos`, `clip_segments`, clip-pipeline scripts, or the media directory. Whether that is the intended architecture is **not verified**.

## Evidence checked

- `publish-scheduler.js` selects `school_lessons` where `status = 'draft'` and `scheduled_publish_at` is due, then changes those rows to `published`.
- `routes/adminClipPipelineRoutes.js` controls clip discovery, verification, add, status, and prune operations.
- The pipeline map identifies `clip_videos` and `clip_segments` as clip-related records.
- No direct repository reference from `publish-scheduler.js` to the clip tables or clip scripts was found in the inspected code.

## Scope

This report is documentation only. No server, database, media, app, or deployment work is proposed in this step.

If implementation becomes necessary, code changes must remain under `scripts/**`. Changes to routes, services, migrations, or `publish-scheduler.js` belong to their owners and require an issue for `f13-hear-it` or `owner-api`.

## Steps

1. Trace repository references to `school_lessons`, `clip_videos`, and `clip_segments`.
2. Trace where a clip becomes associated with a lesson or other publishable object.
3. Compare that data contract with the fields consumed by `publish-scheduler.js`.
4. If there is already an indirect relationship, document it and do not add a bridge.
5. If no relationship exists, open an owner issue rather than changing another owner's file.
6. Only if an owner-approved bridge is required, propose a script under `scripts/**` that reads the relevant repository-defined inputs and prints the proposed mapping by default.
7. Require an explicit `--apply` flag for any future write operation.
8. Keep any future script change marked `[RISKY]` and use a branch named `agent/owner-pipeline/<topic>`.

## Dry run first

A future bridge script must default to read-only output. It should print:

- candidate clip identifiers;
- their source and licence status (write `licence not verified` when unknown);
- the proposed destination lesson/publish identifier;
- the exact changes it WOULD make;
- duplicate/idempotency decisions;
- records it cannot safely map.

No database or media writes occur without an explicit apply flag.

## How to check

- Confirm the scheduler's actual input table and status transition from repository code.
- Confirm the clip pipeline's output tables and fields from repository code.
- Verify that every proposed mapping has a deterministic key and cannot create duplicate publish entries.
- Review the dry-run output before any apply operation.
- Have `owner-api` review scheduler changes and `f13-hear-it` review clip-pipeline changes.

## Undo

For this documentation-only plan: no undo is required.

For any future applied bridge, the owner must define a reversible transaction or backup strategy before approving it. Do not invent live rollback commands because server/database access is outside this agent's scope.

## Approvals

- `owner-api`: scheduler/publish path.
- `f13-hear-it`: Hear-it clip pipeline contract.
- owner-pipeline: repository-side script proposal, if one is eventually needed.

## Open question

Is the `publish-scheduler.js` path correct for the intended clip-publishing workflow? **not verified**.

## Known limitations

Server state, media files, live database contents, application behavior, and source licences were not inspected. Clip-source licence status is **licence not verified** unless explicitly recorded in repository documentation.
