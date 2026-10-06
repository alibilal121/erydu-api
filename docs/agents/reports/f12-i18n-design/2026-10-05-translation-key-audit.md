# F12 i18n translation-key audit — 2026-10-06

Verified read-only audit. No client source files changed.

- Safety: **not frozen**; no open issue or PR with the exact `freeze` label returned across the four repos.
- Oldest open F12 issue: `erydu-api#101`.
- No open PR for `f12-i18n-design` returned.
- Git tree enumeration found:
  - Web: `src/contexts/LocaleContext.jsx`
  - Admin: `src/contexts/LocaleContext.jsx`
  - App: `lib/core/i18n/i18n_reference_en.json`, `lib/core/i18n/i18n_reference_ar.json`, `lib/providers/locale_provider.dart`

## Verified app catalog counts

| Language | Reference keys | Missing vs English | Values identical to English |
|---|---:|---:|---:|
| English | 3,221 | 0 | 0 |
| Arabic | 3,215 | 6 | 3,198 |

Missing Arabic keys: `nav.work`, `legal.privacy`, `legal.terms`, `legal.cookies`, `search.learnOverview`, `settings.blockedUsers`.

The 3,198 identical values are a completeness signal only; no language-quality judgment is made here.

## Verified client gaps

- Web `isRtl` is only true for `ar`.
- Web and Admin `t()` return the key when a translation is missing, so `t(k) || fallback` cannot fall back.
- Admin RTL is enabled for `ar` and `ku`, but not `fa`, `ur`, or `he`.
- App offline cache restoration hard-codes RTL to `ar` and `ku` before language metadata loads.
- Web/Admin use API-served catalogs; exact per-language local key counts are not applicable from repository-local files.

## Checks

- Freeze-label searches: completed; no exact-label matches.
- Open F12 issue/PR searches: completed; #101 is oldest; no open F12 PR.
- Required agent docs and F12 feature note: read.
- Repository tree enumeration: completed for Web/Admin/App.
- App English/Arabic comparison: completed; counts above.
- npm, Flutter, builds, tests, CI, and live server/database checks: **not run**.

## Next action
Open a docs-only PR from the existing branch and add one worklog comment with the PR link. Owner follow-up should fix the Web/Admin fallback and RTL coverage, then fill the six missing Arabic keys and translate the mirrored Arabic values.
