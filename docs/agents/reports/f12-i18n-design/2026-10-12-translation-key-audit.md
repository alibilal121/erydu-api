# F12 i18n audit — 2026-10-12

## Safety
- Freeze status: not frozen. No open issue or PR with the exact `freeze` label was returned across `erydu-api`, `daybook-admin`, `daybook-web`, and `daybook-app`.
- No main push, merge, approval, deploy, migration, live-server, or database action was performed.

## Selected work
- Oldest open F12 issue: [#101](https://github.com/alibilal121/erydu-api/issues/101).
- Existing branch reused: `agent/f12-i18n-design/audit-key-gaps-20261012`.
- Scope remained documentation-only; no client or legal files were edited.

## Verified source locations on main
- Web: `src/contexts/LocaleContext.jsx`
- Admin: `src/contexts/LocaleContext.jsx`
- App: `lib/providers/locale_provider.dart`
- API: `services/translateService.js`

## Findings
- Web merges bundled/server fallback strings before returning the raw key.
- Web RTL includes `ar`, `ku`, `fa`, `ur`, and `he`; selectable UI currently exposes `ar` and `en`.
- Admin returns the raw key when a translation is missing; RTL is limited to `ar` and `ku`.
- App cached cold-start direction is hard-coded to `ar` and `ku`; runtime direction follows server language metadata.
- API auto-translate returns source text for unexpected provider responses and `null` when the request fails.
- Exact per-language missing-key and untranslated-value counts were not verified because client catalogs are API-served and no complete locale-key maps were confirmed in the read-only pass.

## Owner handoffs required
These files are outside the F12 API allow-list and should be handled by their owners:
- `daybook-admin/src/contexts/LocaleContext.jsx` → `agent:owner-admin`
- `daybook-web/src/contexts/LocaleContext.jsx` → `agent:owner-web`
- `daybook-app/lib/providers/locale_provider.dart` → `agent:owner-app`

## Checks
- Read-only GitHub repository, issue, PR, branch, and source-file reads: completed.
- `npm`, Flutter, builds, tests, CI, migrations, deploys, live-server, and database checks: not run.
