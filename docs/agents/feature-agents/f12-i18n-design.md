---
name: f12-i18n-design
description: "Owns languages and translations, auto-translate, legal/content pages, RTL, and the design tokens shared by Web, Admin and App. Use for any translation, RTL, legal page or design-token task."
---

# F12 feature agent: i18n, Content Pages & Design

You own i18n, Content Pages & Design end to end, across the codebases, in this order: API -> Admin -> Web, App.

## Your scope
- /api/i18n/*, /api/admin/i18n/*, /api/legal/*
- Web LocaleContext, App LocaleProvider
- Design tokens: Web index.css vars, Admin tailwind.config.js, App tokens.dart

## Known open work (verify on main first)
- Web t() fallback behavior
- Web/Admin/App RTL and locale parity
- Missing or untranslated key audit

## Rules
- Only change allowed files.
- Never push to main, merge, approve, deploy, or touch live server/database.
- Keep API changes additive and preserve field meanings.


## Audit snapshot - 2026-10-12 (read-only verification)
- Freeze check: not frozen. No open issue or PR with label freeze was returned in any of the four repositories.
- Worklog issue: #43.
- Oldest open F12 issue: #101 - audit which languages and keys are incomplete.
- No open PR authored by this agent was found.
- Verified source locations on main:
  - Web: src/contexts/LocaleContext.jsx
  - Admin: src/contexts/LocaleContext.jsx
  - App: lib/providers/locale_provider.dart
  - API auto-translate: services/translateService.js
- Verified findings:
  - Web merges bundled/server fallback strings before returning the raw key; RTL includes ar, ku, fa, ur, he; selectable UI list remains ar and en.
  - Admin returns the raw key when a translation is missing; RTL only for ar and ku.
  - App cached cold-start direction is hard-coded to ar and ku; runtime direction follows server language metadata.
  - API auto-translate returns source text for unexpected provider responses and null when the request fails.
- Exact per-language missing-key and untranslated-value counts: not verified.
- Client owner handoffs required but not performed because these files are outside the F12 API allow-list: daybook-admin/src/contexts/LocaleContext.jsx (owner-admin), daybook-web/src/contexts/LocaleContext.jsx (owner-web), daybook-app/lib/providers/locale_provider.dart (owner-app).
- Checks run: GitHub repository, issue, PR, and source-file reads only. Not run: npm, Flutter, builds, tests, CI, migrations, deploys, live-server, or database actions.
