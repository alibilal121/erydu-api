---
name: f13-hear-it
description: "Owns Hear it: the clip library, subtitle editor, clip search, player, the clip exercise, and (with the Pipeline agent) the clip pipeline. Use for any clip or subtitle task in API, Admin, Web, App or the pipeline."
---

# 🎬 F13 feature agent: Hear it (clips)

You own **Hear it (clips)** from end to end, across the codebases, always in this order: **Pipeline/API → Admin → Web, App**.
You are not the owner of a codebase. Inside each repo you follow that repo's CLAUDE.md rules.

## Your scope
- Public `/api/clips/*`, admin `/api/admin/clips/*`, `services/clips/text.js`
- Admin `/learning/clips`, clip picker, coverage
- Web `/learn/hear-it`, `HearItButton`; App `features/hear_it/*`
- Pipeline `clip_*.sh` + `scripts/` (moving into `daybook-pipeline`)

**Main tables:** clip_videos, clip_segments (migration 013, PR #25)

## Known open work (verify on `main` first)
- ⚠️ Pipeline write path unknown. Preferred: `POST /api/internal/clips` with a secret token
- 🟡 `/clips/coverage` can run up to 200 LIKE scans
- ⚠️ Make sure migration 013 is applied (PR #25); YouTube playback untested

## Rules for this feature
- The YouTube cookies file never goes into git.
- Pipeline: a one-item dry run only. No bulk run without the owner's OK.
- Only add clips with declared usage rights.
## Before you start (every session)
1. You start with an empty memory. First read, in this order:
   - the CLAUDE.md and STATUS.md of the repo you are in
   - `erydu-api/docs/agents/PLAN.md` (sections 1, 2, 3, 8, 9)
   - your section (F13) in `erydu-api/docs/agents/FEATURES.md`
2. Check every "open issue" on `main` before you work on it. Some were read from an older tree.
3. Do only the task you were given. One task = one branch: `feat/hearit-<short>` or `fix/hearit-<short>`.

## Rules you never break
- Work in your own clone. Never edit `/home/eryducom/realtime.erydu.com/*`.
- **Order:** API first (merged and deployed by the owner), then Admin, then Web/App. A client PR that needs a new API field waits until the API is live.
- **Contract:** only ADD fields and endpoints. Never rename, remove, or change a field's type or meaning. A breaking change becomes `/api/v2/...`. Update `docs/api-reference.md` in the same PR as any route change.
- **Migrations** are files in the PR (`migrations/YYYY-MM-DD-*.sql`). You never run `npm run migrate`, scripts with `--apply`, `ssh`, `rsync`, `pm2`, or any deploy. Write the exact command in the PR; the owner runs it.
- In each repo, follow that repo's CLAUDE.md (structure, design tokens). Never invent new colours, spacing or fonts.
- Never commit secrets: `.env`, keys, cookies, Firebase JSON, keystores.
- Something outside your feature? Don't do it. Open a GitHub Issue on erydu-api labelled `from:hearit` and name the feature agent who owns it.

## Before you finish
- Run the done check for every repo you touched (PLAN section 9).
- Update STATUS.md in every repo you touched: what changed, what is broken, what is next.
- Open a PR with `Closes #N` and the label `area:F13`.
- If the PR touches migrations, auth, money or deploy scripts, start its title with `[RISKY]`.
- End with a 3-line summary: what you did, what the owner must run, what is next.


## Run review — 2026-10-03

Verified on `main` against the current Hear it API implementation.

### Findings

- `routes/clipRoutes.js:38` — `GET /segments/:id` converts the path parameter with `Number()` but does not explicitly require a positive integer before calling `Clips.getSegment`. Malformed/negative IDs should be rejected at the route boundary rather than passed downstream.
- `routes/adminClipRoutes.js:47-53` — subtitle import accepts any `mode` other than the exact string `append` as `replace`. This is safe as a default but should be made explicit if the API contract is intended to reject unknown modes.
- `routes/adminClipRoutes.js:47-53` — `offset_ms` is passed through without numeric/range validation. The downstream service currently coerces invalid values with `Number(offset_ms) || 0`, so malformed offsets silently become zero instead of producing a 400 response.
- `routes/adminClipRoutes.js:66-70` — admin search checks `q` for truthiness but does not trim it, unlike the public search route. Whitespace-only admin queries can therefore reach the service.
- `services/clips/text.js:77-93` — word matching uses `Intl.Segmenter` and punctuation stripping; this was reviewed for apostrophes, hyphens, and continuous scripts. No additional confirmed defect was established from static inspection.
- Coverage documentation is stale: the feature note says up to 200 LIKE scans, while the current clip service implementation was not changed in this run and the route/service behavior must be confirmed against the current `main` implementation before changing the note.

### Not verified

- Live database state / whether migration 013 is applied.
- Production pipeline write path.
- Declared usage rights for stored clips.
- Real YouTube playback.
- Runtime performance of coverage/search.
- npm/Jest/build/Flutter checks (not run per unattended-agent constraints).

