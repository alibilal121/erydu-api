# Release Notes

## Released 2026-09-29 — Admin panel (Agent Hub)

- **Repo / PR:** `alibilal121/daybook-admin` — https://github.com/alibilal121/daybook-admin/pull/4
- **What changed:** Admin panel gained the Agent Hub with 6 tabs and 63 agents. Source was `daybook-admin`, branch `feat/agent-office-hub`, commit `26d200d`. The live API was not changed by this release, so the hub used its browser-saved/demo behavior rather than live Agent Office data.
- **Verified historical build/deploy facts:** The owner's assistant built with `GOMAXPROCS=1 UV_THREADPOOL_SIZE=2 node node_modules/vite/bin/vite.js build` (exit 0), copied `dist/.` into `~/realtime.erydu.com/admin/` with `cp -a`, and kept the old `assets/` (207 old files, none missing afterwards).
- **Backup path used:** `~/admin-backup-2026-09-29-2217`.
- **Owner deploy steps from AGENTS.md §6 (not run by this agent):**
  ```
  cd ~/daybook-admin && git checkout main && git pull --ff-only origin main
  npm ci --ignore-scripts && node node_modules/vite/bin/vite.js build
  cp -a ~/realtime.erydu.com/admin ~/admin-backup-$(date +%F-%H%M)
  rm -rf ~/realtime.erydu.com/admin/assets/* && cp -a dist/. ~/realtime.erydu.com/admin/
  ```
- **How to verify:** `https://realtime.erydu.com/admin/` should return 200; `https://realtime.erydu.com/admin/assets/AgentHub-DOgNarrV.js` should return 200; `https://realtime.erydu.com/api/health` should return 200; `https://realtime.erydu.com/` should redirect to `/admin/`. These exact checks were historically reported by the owner's assistant, not run by this agent.
- **How to undo:** With the owner's go, restore `cp -a ~/admin-backup-2026-09-29-2217/. ~/realtime.erydu.com/admin/`.
- **READY status:** NOT READY: PR #4 has no recorded CI status and no review-qa verdict on its current commit `cd61932564408869584770823af284d15cd9edd3`; no open `[SECURITY]` issue was found. The entry records a historical release that was already deployed.

## Pending 2026-10-01 — API deploy plan (not released; owner go required)

- **Repo / PR:** `alibilal121/erydu-api`; no GitHub PR currently exists for branch `feat/agent-office-control`. Branch https://github.com/alibilal121/erydu-api/tree/feat/agent-office-control currently points to commit `8b51fd92e67a440e2252e7a023869b4928c591cf`.
- **What changes:** Agent Office API control/registry behavior, including `agent_office_registry`, `agent_office_tasks`, and `agent_office_settings` in migration `2026-09-30-agent-office-registry.sql`. The earlier Agent Office API change is PR https://github.com/alibilal121/erydu-api/pull/27.
- **Current live state reported in issue #33:** `~/apps/erydu-api` is on `main`, 14 commits behind `origin/main`; hand edits exist in `routes/index.js`, `routes/mediaRoutes.js`, `routes/uploadRoutes.js`, plus untracked `routes/adminClipPipelineRoutes.js`. Do not overwrite them.
- **Backup path:** database dump before any migration; exact dump destination was not specified in the source facts, so this plan does not invent one. Preserve the saved hand-edit branch and prior application state before updating.
- **Owner deploy steps from AGENTS.md §6 (not run by this agent):**
  ```
  # API
  mysqldump <database> > <owner-chosen-backup-path>
  cd ~/apps/erydu-api && git checkout main && git pull --ff-only origin main && npm ci
  # apply ONLY the new numbered files in migrations/ that the PR added
  # then restart the app in cPanel -> Setup Node.js App
  ```
  Apply only `2026-09-28-agent-office.sql`, then (only after the control PR is merged) `2026-09-30-agent-office-registry.sql`. Never run `npm run migrate` blindly. Do not overwrite the server's hand edits while reconciling the 14 commits.
- **How to verify:** `https://realtime.erydu.com/api/health` should return a healthy 200 response; `https://realtime.erydu.com/api/admin/agent-office/registry` should return 401 without login. Confirm the intended commit is present, only the listed migrations were applied, and the Node app restarted successfully.
- **How to undo:** Stop the app, restore the database from the pre-migration dump if needed, restore the prior application state, and restore the saved hand-edit branch. Do not overwrite the hand edits.
- **Not run by this agent:** no server access, database dump, build, migration, restart, HTTP check, or deployment was run.
- **READY status:** NOT READY: no PR exists for `feat/agent-office-control`, so there is no current PR review-qa verdict; no CI status was verified for that branch, and owner go naming the deployment target is still required. No open `[SECURITY]` issue was found.

## Checklists

### API
- [ ] Back up the database with `mysqldump` before any migration.
- [ ] Preserve and reconcile the server's hand edits before updating code.
- [ ] Pull `main`, run `npm ci`, and apply only the exact new numbered migration files listed above.
- [ ] Restart in cPanel -> Setup Node.js App.
- [ ] Verify the exact health and protected registry URLs above.

### Web
- [ ] Back up `~/public_html` to `~/public_html-backup-$(date +%F-%H%M)` (copy index.html, icons, and top-level files).
- [ ] Run `npm ci --ignore-scripts && node node_modules/vite/bin/vite.js build`.
- [ ] Copy `dist/.` into `~/public_html/`; keep `.htaccess` and old `assets/`.
- [ ] Verify `https://erydu.com` returns the expected learner app.

### Admin
- [ ] Back up `~/realtime.erydu.com/admin` to `~/admin-backup-$(date +%F-%H%M)`.
- [ ] Run `npm ci --ignore-scripts && node node_modules/vite/bin/vite.js build`.
- [ ] Copy `dist/.` into `~/realtime.erydu.com/admin/` without deleting old assets.
- [ ] Verify `https://realtime.erydu.com/admin/` returns 200.

## Rollback
- API: stop the app, restore the pre-migration database dump, restore the prior application state and saved hand-edit branch, then restart in cPanel.
- Admin: with the owner's go, restore the selected admin backup into `~/realtime.erydu.com/admin/`.
- Web: with the owner's go, restore the selected `~/public_html-backup-YYYY-MM-DD-HHMM` contents while preserving the current `.htaccess`.
- Keep backups for at least 7 days before deletion.
