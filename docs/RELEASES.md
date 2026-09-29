# Release Notes

## Released 2026-09-29 — Admin panel (Agent Hub)

- **What:** Admin panel with the new Agent Hub (6 tabs, 63 agents).
- **Source:** `daybook-admin`, branch `feat/agent-office-hub`, commit `26d200d`.
- **Build run:** `GOMAXPROCS=1 UV_THREADPOOL_SIZE=2 node node_modules/vite/bin/vite.js build` (exit 0).
- **Deploy folder:** copied `dist/.` into `~/realtime.erydu.com/admin/` with `cp -a`; the old `assets/` was kept (207 old files, none missing afterwards).
- **Backup:** `~/admin-backup-2026-09-29-2217`.
- **Verification run on the server:** `/admin/` returned 200, `assets/AgentHub-DOgNarrV.js` returned 200, `/api/health` returned 200, and `/` redirected to `/admin/`.
- **Not changed:** API, database, domains, DNS, and `.htaccess`.
- **Rollback:** with the owner's go, `cp -a ~/admin-backup-2026-09-29-2217/. ~/realtime.erydu.com/admin/`.
- **Known limit:** the live API does not have the Agent Office yet, so the hub shows “Saved in this browser”.

## Pending — API deploy plan (not released; needs the owner's go naming the target)

- **Current live folder:** `~/apps/erydu-api`, on `main`, 14 commits behind `origin/main`.
- **Hand edits to preserve:** `routes/index.js`, `routes/mediaRoutes.js`, `routes/uploadRoutes.js` (modified), and `routes/adminClipPipelineRoutes.js` (untracked). The 14 new commits also change `routes/index.js`, so they will clash. Save the hand edits to a branch before updating; do not overwrite them.
- **Missing on the server:** the Agent Office files and migration `2026-09-28-agent-office.sql`.
- **Order of operations:**
  1. Back up the database with `mysqldump`.
  2. In `~/apps/erydu-api`, bring in the code with `git pull --ff-only`, then run `npm ci`.
  3. Apply only these migrations, in order: `2026-09-28-agent-office.sql`, then `2026-09-30-agent-office-registry.sql` after PR `feat/agent-office-control` is merged.
  4. Restart the Node app in cPanel.
  5. Verify `/api/health` and `/api/admin/agent-office/registry`; expect 401 without login.
- **Builds:** run the project build in `~/apps/erydu-api` after `npm ci`, using the repository's documented build command if one is defined; otherwise report that no build command was run.
- **Backups:** database dump before migrations; preserve the pre-update application state and the saved hand-edit branch.
- **How to verify:** confirm the target folder is on the intended commit, migrations completed in order, the Node app restarted successfully, `/api/health` is healthy, and the registry endpoint returns the expected 401 without login.
- **How to undo:** stop the app, restore the database from the dump if migrations must be reversed, restore the prior application state, and restore the saved hand-edit branch; do not overwrite the hand edits.
- **Not run by this agent:** no server access, build, migration, restart, HTTP checks, or deployment was run here.
