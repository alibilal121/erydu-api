# F12 i18n translation-key audit — 2026-10-05

## Scope
Read-only audit from repository default branches for the four Daybook repositories. No client source files were changed.

## Verified repository/agent state
- No open issue or PR labeled `freeze` found in `erydu-api`, `daybook-admin`, `daybook-web`, or `daybook-app`.
- Oldest open issue labeled `agent:f12-i18n-design`: `erydu-api#101`.
- No open PR owned by `f12-i18n-design` was found.
- Class B budget is not marked as exhausted in the schedule documents read.

## Translation key comparison
The connected GitHub code-search endpoint returned no indexed matches for the expected client i18n paths or symbols (`LocaleContext`, `LocaleProvider`, `i18n`, `translations`, `tokens.dart`). Exact locale-file paths and file contents for Web, Admin, and App therefore could not be verified safely from this run.

| Repository | English key count | Missing-key count | Untranslated-value count | Status |
|---|---:|---:|---:|---|
| daybook-web | not verified | not verified | not verified | code-search returned no indexed locale matches |
| daybook-admin | not verified | not verified | not verified | code-search returned no indexed locale matches |
| daybook-app | not verified | not verified | not verified | code-search returned no indexed locale matches |

## Verified F12 feature gaps from current main documentation
- Web `t()` returns the key when a string is missing, so a fallback expression such as `t(k) || fallback` cannot run.
- Web RTL is documented as Arabic-only; Persian, Urdu, Hebrew, and Kurdish are not covered by the documented Web direction rule.
- Many hard-coded strings remain; the feature note specifically calls out 51 hard-coded chat greens.

## Checks
- Freeze-label searches: completed; no matches.
- Open F12 issue/PR searches: completed.
- Required `erydu-api` agent docs and F12 feature note: read.
- Client code-search queries: completed; no indexed matches returned.
- npm, Flutter, builds, tests, CI, live server/database checks: not run.

## Next action
Use a checkout or file-tree-capable connector to enumerate the actual locale files in Web, Admin, and App, then replace the “not verified” cells with exact per-language counts and examples.
