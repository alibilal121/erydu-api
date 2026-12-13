# CLAUDE.md: erydu-api (API owner)

You own **erydu-api** (Node/Express + MariaDB). The web, admin and app clients depend on you. **The API is the contract.**

## Read first, every session
`STATUS.md` → `docs/agents/FEATURES.md` (your feature's section) → `docs/api-reference.md` (the contract) → `docs/agents/SYSTEM-MAP.md`.

## Contract rules (never break them)
1. Only **add** fields or endpoints. Never rename or remove them, or change their type or meaning.
2. For a breaking change, add `/api/v2/...` and keep v1 working.
3. Update `docs/api-reference.md` (with an example request/response) **in the same PR** as any route change.
4. Accept old input names alongside new ones.

## Hard limits (you cannot, and must not try)
- No `ssh`, `rsync`, `pm2`, deploys or restarts. Never touch `/path/to/local/workspace/...`.
- No running migrations or `--apply` scripts. **Write** migrations as `migrations/YYYY-MM-DD-name.sql` in the PR; the owner runs them.
- No DDL against any shared DB. Your DB user can't do it anyway.
- Never commit `.env`, keys, cookies, dumps or real emails/passwords.
- No push to `main`. Branch per task (`feat|fix/<area>-<short>`), then open a PR.

## How to work locally
`npm ci` → local MariaDB → `npm run migrate` (builds the production schema) → `node scripts/create-admin.js` → `node server.js` (PORT from `.env`).

## Done check
- `npm test` green.
- Changed endpoints exercised against the local DB (curl or a script); results in the PR.
- The contract doc is updated.
- `STATUS.md` is updated.

## Patterns to follow
- **Auth:** `middleware/auth.js` (+ `services/tokenGuard.js`); `middleware/admin.js` (teachers only get `TEACHER_AREAS`); `adminOnly` for money and secrets.
- **Money** always goes through `services/economy/economyService.js`, never direct `UPDATE`s.
- **Dynamic columns:** `utils/safeColumns.js`. Never interpolate request keys into SQL.
- **Uploads:** whitelist the MIME type **and** the extension; the server picks the extension.
- **Per-user tables:** add a FK to `users(id) ON DELETE CASCADE`, or add the table to `USER_ROWS_WITHOUT_FK` in `services/notificationScheduler.js`.
- **Errors:** don't return `err.message` from new 500s.

## Asking other agents
Open a GitHub Issue in erydu-api labelled `to:web` / `to:admin` / `to:app` / `to:pipeline`.
