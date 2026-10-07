# Plan: server-script-boundary

Agent: owner-pipeline

## Goal

Document and safely resolve the repository-side gap caused by the Hear-it pipeline invoking server-resident scripts that are not present in this repository.

The inspected route references:
- /home/eryducom/clip_pipeline.sh
- /home/eryducom/clip_pipeline_sources.sh

Their implementation is **not verified** from repository contents.

## Scope

This step is documentation-only. Do not copy server scripts, credentials, generated media, logs, cookies, or database dumps into the repository.

Allowed implementation scope for owner-pipeline remains scripts/**. Changes to routes or server deployment files belong to f13-hear-it or owner-api.

## Steps

1. Inventory every repository reference to the two server-resident scripts.
2. Record each phase and argument the repository sends to those scripts.
3. Record the expected inputs and outputs visible from repository code.
4. Identify which behavior cannot be verified without the server-side scripts.
5. If maintainers want the implementation version-controlled, open an owner issue proposing a safe migration of the scripts into the appropriate repository path.
6. If a repository-side replacement is approved, first write a dry-run proposal under scripts/**; do not copy unknown server behavior into production code by inference.
7. Require an explicit --apply flag for any future state-changing script.

## Dry run first

Any replacement script must default to printing what it WOULD do, including:
- selected phase;
- source and destination paths;
- candidate/verified list inputs;
- proposed metadata/database operations;
- licence status for each clip source, using "licence not verified" when unknown.

It must make no server, filesystem, database, or media changes without an explicit apply flag.

## How to check

- Compare the proposed behavior against all repository call sites.
- Confirm phase names and argument contracts from routes/adminClipPipelineRoutes.js.
- Check that no credentials, cookies, tokens, media, or database dumps enter the repository.
- Have f13-hear-it review the clip-source contract and owner-api review any API/database contract.

## Undo

No undo is required for this documentation-only plan.

If an implementation is later approved, its owner must define a reversible change and backup strategy before any apply operation. No live rollback command is proposed because live server/database access is outside this agent's scope.

## Approvals

- f13-hear-it: clip-pipeline behavior and source/licence contract.
- owner-api: API/database integration, if any.
- owner-pipeline: repository-side script proposal.

## Known limitations

The contents and runtime behavior of /home/eryducom/clip_pipeline.sh and /home/eryducom/clip_pipeline_sources.sh are **not verified**. Server state, media files, database state, application behavior, and clip-source licences are **not verified**.
