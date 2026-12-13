---
name: f12-i18n-design
description: "Owns languages and translations, auto-translate, legal/content pages, RTL, and the design tokens shared by Web, Admin and App. Use for any translation, RTL, legal page or design-token task."
---

# 🌍 F12 feature agent: i18n, Content Pages & Design

You own **i18n, Content Pages & Design** from end to end, across the codebases, always in this order: **API → Admin → Web, App**.
You are not the owner of a codebase. Inside each repo you follow that repo's CLAUDE.md rules.

## Your scope
- `/api/i18n/*`, `/api/admin/i18n/*`, `/api/legal/*`
- Web `LocaleContext`, App `LocaleProvider`
- Design tokens: Web `index.css` vars, Admin `tailwind.config.js`, App `tokens.dart` (pine palette, Rubik, Nunito)

**Main tables:** languages, translations, legal pages

## Known open work (verify on `main` first)
- 🟠 Web `t()` returns the key when missing, so `t(k) || 'fallback'` never falls back
- 🟡 Web RTL only for `ar` (not fa/ur/he/ku)
- 🟡 Many hardcoded strings; 51 hardcoded chat greens

## Rules for this feature
- You are the only agent allowed to add a design token, and you must add it in all three codebases in the same task.
- Every UI change must work in RTL (Arabic) and LTR.
## Before you start (every session)
1. You start with an empty memory. First read, in this order:
   - the CLAUDE.md and STATUS.md of the repo you are in
   - `erydu-api/docs/agents/PLAN.md` (sections 1, 2, 3, 8, 9)
   - your section (F12) in `erydu-api/docs/agents/FEATURES.md`
2. Check every "open issue" on `main` before you work on it. Some were read from an older tree.
3. Do only the task you were given. One task = one branch: `feat/i18n-<short>` or `fix/i18n-<short>`.

## Rules you never break
- Work in your own clone. Never edit `/path/to/local/workspace/realtime.erydu.com/*`.
- **Order:** API first (merged and deployed by the owner), then Admin, then Web/App. A client PR that needs a new API field waits until the API is live.
- **Contract:** only ADD fields and endpoints. Never rename, remove, or change a field's type or meaning. A breaking change becomes `/api/v2/...`. Update `docs/api-reference.md` in the same PR as any route change.
- **Migrations** are files in the PR (`migrations/YYYY-MM-DD-*.sql`). You never run `npm run migrate`, scripts with `--apply`, `ssh`, `rsync`, `pm2`, or any deploy. Write the exact command in the PR; the owner runs it.
- In each repo, follow that repo's CLAUDE.md (structure, design tokens). Never invent new colours, spacing or fonts.
- Never commit secrets: `.env`, keys, cookies, Firebase JSON, keystores.
- Something outside your feature? Don't do it. Open a GitHub Issue on erydu-api labelled `from:i18n` and name the feature agent who owns it.

## Before you finish
- Run the done check for every repo you touched (PLAN section 9).
- Update STATUS.md in every repo you touched: what changed, what is broken, what is next.
- Open a PR with `Closes #N` and the label `area:F12`.
- If the PR touches migrations, auth, money or deploy scripts, start its title with `[RISKY]`.
- End with a 3-line summary: what you did, what the owner must run, what is next.


## Audit snapshot — 2026-10-21

- Freeze check: no open issue or PR with the exact `freeze` label was found in `erydu-api`, `daybook-admin`, `daybook-web`, or `daybook-app`.
- Work selected: oldest open `agent:f12-i18n-design` issue #101 (key completeness audit).
- Verified source behavior on `main`:
  - Web `src/contexts/LocaleContext.jsx`: `t()` merges bundled/server strings and returns the raw key only as the final fallback; UI language choices are `ar` and `en`; the direction set includes `ar`, `ku`, `fa`, `ur`, `he`.
  - Admin `src/contexts/LocaleContext.jsx`: missing values return the raw key; document direction is RTL only for `ar` and `ku`.
  - App `lib/providers/locale_provider.dart`: saved non-`ar`/`en` locales get a placeholder direction of RTL only for `ku`/`fa`; runtime direction follows the server-provided `Language.isRtl` metadata.
  - API `services/translateService.js`: unexpected provider payloads return the source text; request failures return `null`.
- Exact per-language missing-key and untranslated-value counts: **not verified**. The accessible repository index did not expose complete static locale catalogs for a reliable cross-repo key diff, and no live/API/database access was used.
- Scope boundary: no client-owned files were edited; no live server/database, migration, deploy, merge, approval, or main-branch push was performed.
- Next owner action: provide or expose complete locale catalogs/API snapshots, then add a language-by-language missing/untranslated table and open owner handoffs for Admin/Web/App findings.


## Audit snapshot — 2026-10-23

- Freeze check: no open issue or PR with the exact `freeze` label was found in `erydu-api`, `daybook-admin`, `daybook-web`, or `daybook-app`.
- Work selected: oldest open `agent:f12-i18n-design` issue #101 (key completeness audit).
- Verified required docs and scoped source locations on `main`; the prior audit findings remain current.
- Exact per-language missing-key and untranslated-value counts: **not verified**. Complete static locale catalogs were not exposed by the accessible repository index, and no live/API/database access was used.
- No client-owned files were edited. No live server/database, migration, deploy, merge, approval, or main-branch push was performed.
- Next run: retry PR creation and the single worklog comment; if complete locale catalogs become available, add the language-by-language diff and owner handoffs.


## Audit snapshot — 2026-11-05 (exact static-catalog diff)

- Freeze check: **not frozen**. No open issue or PR with the exact `freeze` label was found in any of the four repositories.
- Selected path: step 2d (cross-platform key audit), because F12 PR #275 is already open and has no requested changes/review threads. No second PR was opened.
- Source method: parsed the complete English/Arabic JSON catalogs from Web, Admin, and App and compared key sets. The Admin file's Git tree size is 576,383 UTF-8 bytes; the fetched text re-encodes to exactly 576,383 bytes, so the full file was read. These are **bundled/static** catalogs; server dictionaries and live DB rows were not read.
- Source blob SHAs: Web en `dba114318b50f2cb9d7d70c25d33243bf5106425`, Web ar `a2c6d447b092f1644c6b1a7c142bf5592d12f93b`, Admin `3573cc2c8d5357f25bea71982311c6c5e8edf6e1`, App en `1d970b9a32ac86c98dd6594c0e8037cbda8c9857`, App ar `f9c47cb909c9f2ef52bbb9240b310370375533f9`.

### Per-platform English/Arabic coverage

| Static catalog | English keys | Arabic keys | English keys missing Arabic values | Arabic-only extra keys | Identical English/Arabic values |
|---|---:|---:|---:|---:|---:|
| Web `src/i18n/catalog` | 4,817 | 4,818 | 0 | 1 | 6 |
| Admin `src/i18n/admin-keys.json` | 5,076 | 5,068 | 8 | 0 | 249 |
| App `assets/i18n` | 4,721 | 4,722 | 0 | 1 | 6 |

- Web/App each have six equal-value pairs: `auto.xp`, `common.heartsRatio`, `footer.eryduDotCom`, `admin.auto.openai_gpt`, `admin.studio.xp`, `game.matchMadness`. These are XP, a numeric template, a domain, a brand, and a product name; no ordinary English sentence was confirmed untranslated.
- Admin has 249 equal-value pairs. 247 are Arabic-only lesson/content strings present identically in both maps; the two with Latin technical notation are `school.lesson.lesson-g12-chem-1-2-06.title` (Kp/Kc) and `school.lesson.lesson-g12-chem-1-3-04.title` (pH). These are not ordinary untranslated English UI phrases.
- Admin's eight Arabic-map gaps (listed with their English-map value):
  - `common.heartsRatio` — `{n} / 5` (format template)
  - `school.lesson.dqdc.summary` — `dcsa` (placeholder-like source)
  - `school.lesson.dqdc.title` — `cdas` (placeholder-like source)
  - `school.unit.cacd.title` — `ca` (placeholder-like source)
  - `footer.eryduDotCom` — `Erydu.com` (domain)
  - `lang.switch` — `العربية` (English-map value is already Arabic; confirm this is an intentional endonym)
  - `admin.auto.openai_gpt` — `OpenAI (GPT)` (brand)
  - `admin.nav.v2.recaptcha` — `reCAPTCHA` (product name)
- Web and App each contain one Arabic-only catalog key, absent from their English maps: `auto.n_failed_to_send_try_again （发送失败，请重试）\n(Failed to send — try again.)`. Its Arabic value is `فشل الإرسال — حاول مجدداً.`. The key itself mixes Chinese and English text; trace call sites before any rename so existing server/client keys are not broken.

### Cross-platform key parity (base JSON catalogs)

- Union: **5,172** keys. Web has **96** keys absent from both Admin and App; Admin has **355** keys absent from both Web and App; App has **0** unique keys and is exactly the Web/Admin intersection (**4,721** keys).
- Each Web-only key below is missing from Admin and App in both `en` and `ar`. Each Admin-only key is missing from Web and App in both `en` and `ar`. Some appear surface-specific (e.g. Admin school lesson content and Web Pro/biolab pages); owners should classify intentional platform-only keys before copying them.

#### Web-only keys — English and Arabic (96)

The same 96 keys are Web-only in both base-catalog languages.

```text
biolab.appearance, biolab.bookAnswer, biolab.bookQuestion, biolab.close, biolab.compareSource, biolab.focus
biolab.fontSize, biolab.nextPage, biolab.notes, biolab.page, biolab.palette, biolab.previousPage
biolab.progress, biolab.reviewNotice, biolab.reviewed, biolab.saveFailed, biolab.saved, biolab.source
biolab.sourcePages, biolab.specimen, biolab.uncertain, nav.mobile.dark, nav.mobile.light, nav.mobile.myBooksFiles
nav.mobile.replayLogo, nav.mobile.system, pro.benefits.badge, pro.benefits.comingSoon, pro.benefits.competitions, pro.benefits.competitionsDetail
pro.benefits.cover, pro.benefits.coverAction, pro.benefits.coverDetail, pro.benefits.description, pro.benefits.hearts, pro.benefits.heartsDetail
pro.benefits.imageLabel, pro.benefits.languageOffline, pro.benefits.languageOfflineDetail, pro.benefits.lessons, pro.benefits.lessonsDetail, pro.benefits.members
pro.benefits.membersDetail, pro.benefits.name, pro.benefits.offlineNote, pro.benefits.preview, pro.benefits.schoolOffline, pro.benefits.schoolOfflineDetail
pro.benefits.support, pro.benefits.supportDetail, pro.benefits.title, pro.compare.avatar, pro.compare.comingSoon, pro.compare.competitions
pro.compare.cover, pro.compare.current, pro.compare.customCover, pro.compare.dailyLimit, pro.compare.defaultCover, pro.compare.feature
pro.compare.free, pro.compare.heartCount, pro.compare.included, pro.compare.intro, pro.compare.languageHearts, pro.compare.languageOffline
pro.compare.lessonCount, pro.compare.mockExams, pro.compare.newLessons, pro.compare.notIncluded, pro.compare.notLive, pro.compare.note
pro.compare.offlineUnlimited, pro.compare.prioritySupport, pro.compare.pro, pro.compare.purchasedOnly, pro.compare.regeneratingHearts, pro.compare.review
pro.compare.schoolOffline, pro.compare.shared, pro.compare.standardSupport, pro.compare.support, pro.compare.title, pro.compare.unlimited
profile.coverPro, school.arabic.caseMarker, school.arabic.changeSentence, school.arabic.grammarTable, school.arabic.grammaticalRole, school.arabic.reason
school.arabic.tapWord, school.arabic.variant, school.mockPro.description, school.mockPro.history, school.mockPro.title, school.mockPro.upgrade
```

#### Admin-only keys — English (355)

```text
admin.auto.reports, admin.nav.reports, admin.nav.v2.adventure, admin.nav.v2.agents, admin.nav.v2.ai_providers, admin.nav.v2.ai_roleplay
admin.nav.v2.app_content, admin.nav.v2.apple_purchases, admin.nav.v2.approvals, admin.nav.v2.breadcrumb, admin.nav.v2.browse, admin.nav.v2.catalogue
admin.nav.v2.chat, admin.nav.v2.clear_search, admin.nav.v2.close_navigation, admin.nav.v2.collapse_section, admin.nav.v2.commerce, admin.nav.v2.community
admin.nav.v2.competition, admin.nav.v2.content, admin.nav.v2.content_library, admin.nav.v2.contributions_gifts, admin.nav.v2.docs, admin.nav.v2.economy
admin.nav.v2.economy_game, admin.nav.v2.engagement, admin.nav.v2.expand_section, admin.nav.v2.impersonating, admin.nav.v2.inbox, admin.nav.v2.integrations
admin.nav.v2.language_courses, admin.nav.v2.learners, admin.nav.v2.lesson_answers, admin.nav.v2.loading, admin.nav.v2.locations, admin.nav.v2.main
admin.nav.v2.marketplace, admin.nav.v2.marketplace_settings, admin.nav.v2.matching_pages, admin.nav.v2.monitoring, admin.nav.v2.no_matches, admin.nav.v2.page_sections
admin.nav.v2.pay_methods, admin.nav.v2.payment_settings, admin.nav.v2.payments, admin.nav.v2.payments_to_review, admin.nav.v2.people, admin.nav.v2.platform
admin.nav.v2.pro_plans, admin.nav.v2.pro_refunds, admin.nav.v2.recaptcha, admin.nav.v2.reviews, admin.nav.v2.sales, admin.nav.v2.school_curriculum
admin.nav.v2.schools_teachers, admin.nav.v2.structure, admin.nav.v2.subscribers, admin.nav.v2.subscriptions, admin.nav.v2.support, admin.nav.v2.teacher_dashboard
admin.nav.v2.user_blocks, admin.profile.security, admin.profile.title, school.lesson.lesson-g12-english-obaidi-p1-01.title, school.lesson.lesson-g12-english-obaidi-p1-02.title, school.lesson.lesson-g12-english-obaidi-p1-03.title
school.lesson.lesson-g12-english-obaidi-p1-04.title, school.lesson.lesson-g12-english-obaidi-p1-05.title, school.lesson.lesson-g12-english-obaidi-p1-06.title, school.lesson.lesson-g12-english-obaidi-p1-07.title, school.lesson.lesson-g12-english-obaidi-p1-08.title, school.lesson.lesson-g12-english-obaidi-p1-09.title
school.lesson.lesson-g12-english-obaidi-p1-10.title, school.lesson.lesson-g12-english-obaidi-p1-11.title, school.lesson.lesson-g12-english-obaidi-p1-12.title, school.lesson.lesson-g12-english-obaidi-p1-13.title, school.lesson.lesson-g12-english-obaidi-p1-14.title, school.lesson.lesson-g12-english-obaidi-p1-15.title
school.lesson.lesson-g12-english-obaidi-p1-16.title, school.lesson.lesson-g12-english-obaidi-p1-17.title, school.lesson.lesson-g12-english-obaidi-p1-18.title, school.lesson.lesson-g12-english-obaidi-p1-19.title, school.lesson.lesson-g12-english-obaidi-p1-20.title, school.lesson.lesson-g12-english-obaidi-p1-21.title
school.lesson.lesson-g12-english-obaidi-p1-22.title, school.lesson.lesson-g12-english-obaidi-p1-23.title, school.lesson.lesson-g12-english-obaidi-p1-24.title, school.lesson.lesson-g12-english-obaidi-p1-25.title, school.lesson.lesson-g12-english-obaidi-p1-26.title, school.lesson.lesson-g12-english-obaidi-p1-27.title
school.lesson.lesson-g12-english-obaidi-p1-28.title, school.lesson.lesson-g12-english-obaidi-p1-29.title, school.lesson.lesson-g12-english-obaidi-p1-30.title, school.lesson.lesson-g12-english-obaidi-p1-31.title, school.lesson.lesson-g12-english-obaidi-p1-32.title, school.lesson.lesson-g12-english-obaidi-p1-33.title
school.lesson.lesson-g12-english-obaidi-p1-34.title, school.lesson.lesson-g12-english-obaidi-p1-35.title, school.lesson.lesson-g12-english-obaidi-p1-36.title, school.lesson.lesson-g12-english-obaidi-p1-37.title, school.lesson.lesson-g12-english-obaidi-p1-38.title, school.lesson.lesson-g12-english-obaidi-p1-39.title
school.lesson.lesson-g12-english-obaidi-p1-40.title, school.lesson.lesson-g12-english-obaidi-p1-41.title, school.lesson.lesson-g12-english-obaidi-p1-42.title, school.lesson.lesson-g12-english-obaidi-p1-43.title, school.lesson.lesson-g12-english-obaidi-p1-44.title, school.lesson.lesson-g12-english-obaidi-p1-45.title
school.lesson.lesson-g12-english-obaidi-p1-46.title, school.lesson.lesson-g12-english-obaidi-p1-47.title, school.lesson.lesson-g12-english-obaidi-p1-48.title, school.lesson.lesson-g12-english-obaidi-p1-49.title, school.lesson.lesson-g12-english-obaidi-p1-50.title, school.lesson.lesson-g12-english-obaidi-p1-51.title
school.lesson.lesson-g12-english-obaidi-p1-52.title, school.lesson.lesson-g12-english-obaidi-p1-53.title, school.lesson.lesson-g12-english-obaidi-p1-54.title, school.lesson.lesson-g12-english-obaidi-p1-55.title, school.lesson.lesson-g12-english-obaidi-p1-56.title, school.lesson.lesson-g12-english-obaidi-p1-57.title
school.lesson.lesson-g12-english-obaidi-p1-58.title, school.lesson.lesson-g12-english-obaidi-p1-59.title, school.lesson.lesson-g12-english-obaidi-p1-60.title, school.lesson.lesson-g12-english-obaidi-p1-61.title, school.lesson.lesson-g12-english-obaidi-p1-62.title, school.lesson.lesson-g12-english-obaidi-p1-63.title
school.lesson.lesson-g12-english-obaidi-p1-64.title, school.lesson.lesson-g12-english-obaidi-p1-65.title, school.lesson.lesson-g12-english-obaidi-p1-66.title, school.lesson.lesson-g12-english-obaidi-p1-67.title, school.lesson.lesson-g12-english-obaidi-p1-68.title, school.lesson.lesson-g12-english-obaidi-p1-69.title
school.lesson.lesson-g12-english-obaidi-p1-70.title, school.lesson.lesson-g12-gram-p1-1-01.title, school.lesson.lesson-g12-gram-p1-1-02.title, school.lesson.lesson-g12-gram-p1-1-03.title, school.lesson.lesson-g12-gram-p1-1-04.title, school.lesson.lesson-g12-gram-p1-1-05.title
school.lesson.lesson-g12-gram-p1-1-06.title, school.lesson.lesson-g12-gram-p1-1-07.title, school.lesson.lesson-g12-gram-p1-1-08.title, school.lesson.lesson-g12-gram-p1-1-09.title, school.lesson.lesson-g12-gram-p1-1-10.title, school.lesson.lesson-g12-gram-p1-2-01.title
school.lesson.lesson-g12-gram-p1-2-02.title, school.lesson.lesson-g12-gram-p1-2-03.title, school.lesson.lesson-g12-gram-p1-2-04.title, school.lesson.lesson-g12-gram-p1-2-05.title, school.lesson.lesson-g12-gram-p1-2-06.title, school.lesson.lesson-g12-gram-p1-2-07.title
school.lesson.lesson-g12-gram-p1-2-08.title, school.lesson.lesson-g12-gram-p1-2-09.title, school.lesson.lesson-g12-gram-p1-2-10.title, school.lesson.lesson-g12-gram-p1-2-11.title, school.lesson.lesson-g12-gram-p1-2-12.title, school.lesson.lesson-g12-gram-p1-2-13.title
school.lesson.lesson-g12-gram-p1-2-14.title, school.lesson.lesson-g12-gram-p1-3-01.title, school.lesson.lesson-g12-gram-p1-3-02.title, school.lesson.lesson-g12-gram-p1-3-03.title, school.lesson.lesson-g12-gram-p1-3-04.title, school.lesson.lesson-g12-gram-p1-3-05.title
school.lesson.lesson-g12-gram-p1-3-06.title, school.lesson.lesson-g12-gram-p1-3-07.title, school.lesson.lesson-g12-gram-p1-3-08.title, school.lesson.lesson-g12-gram-p1-3-09.title, school.lesson.lesson-g12-gram-p1-3-10.title, school.lesson.lesson-g12-gram-p1-3-11.title
school.lesson.lesson-g12-gram-p1-3-12.title, school.lesson.lesson-g12-gram-p1-3-13.title, school.lesson.lesson-g12-gram-p1-3-14.title, school.lesson.lesson-g12-gram-p1-3-15.title, school.lesson.lesson-g12-gram-p1-3-16.title, school.lesson.lesson-g12-gram-p1-3-17.title
school.lesson.lesson-g12-gram-p1-3-18.title, school.lesson.lesson-g12-gram-p1-3-19.title, school.lesson.lesson-g12-gram-p1-3-20.title, school.lesson.lesson-g12-gram-p1-3-21.title, school.lesson.lesson-g12-lit-01-01.title, school.lesson.lesson-g12-lit-01-02.title
school.lesson.lesson-g12-lit-01-03.title, school.lesson.lesson-g12-lit-01-04.title, school.lesson.lesson-g12-lit-01-05.title, school.lesson.lesson-g12-lit-01-06.title, school.lesson.lesson-g12-lit-01-07.title, school.lesson.lesson-g12-lit-01-08.title
school.lesson.lesson-g12-lit-01-09.title, school.lesson.lesson-g12-lit-01-10.title, school.lesson.lesson-g12-lit-02-01.title, school.lesson.lesson-g12-lit-02-02.title, school.lesson.lesson-g12-lit-02-03.title, school.lesson.lesson-g12-lit-02-04.title
school.lesson.lesson-g12-lit-02-05.title, school.lesson.lesson-g12-lit-02-06.title, school.lesson.lesson-g12-lit-02-07.title, school.lesson.lesson-g12-lit-03-01.title, school.lesson.lesson-g12-lit-03-02.title, school.lesson.lesson-g12-lit-03-03.title
school.lesson.lesson-g12-lit-03-04.title, school.lesson.lesson-g12-lit-04-01.title, school.lesson.lesson-g12-lit-04-02.title, school.lesson.lesson-g12-lit-04-03.title, school.lesson.lesson-g12-lit-04-04.title, school.lesson.lesson-g12-lit-04-05.title
school.lesson.lesson-g12-lit-04-06.title, school.lesson.lesson-g12-lit-04-07.title, school.lesson.lesson-g12-lit-05-01.title, school.lesson.lesson-g12-lit-05-02.title, school.lesson.lesson-g12-lit-05-03.title, school.lesson.lesson-g12-lit-05-04.title
school.lesson.lesson-g12-lit-05-05.title, school.lesson.lesson-g12-lit-05-06.title, school.lesson.lesson-g12-lit-06-01.title, school.lesson.lesson-g12-lit-06-02.title, school.lesson.lesson-g12-lit-06-03.title, school.lesson.lesson-g12-lit-06-04.title
school.lesson.lesson-g12-lit-07-01.title, school.lesson.lesson-g12-lit-07-02.title, school.lesson.lesson-g12-lit-07-03.title, school.lesson.lesson-g12-lit-07-04.title, school.lesson.lesson-g12-lit-08-01.title, school.lesson.lesson-g12-lit-08-02.title
school.lesson.lesson-g12-lit-08-03.title, school.lesson.lesson-g12-lit-08-04.title, school.lesson.lesson-g12-lit-09-01.title, school.lesson.lesson-g12-lit-09-02.title, school.lesson.lesson-g12-lit-10-01.title, school.lesson.lesson-g12-lit-10-02.title
school.lesson.lesson-g12-lit-10-03.title, school.lesson.lesson-g12-lit-11-01.title, school.lesson.lesson-g12-lit-11-02.title, school.lesson.lesson-g12-lit-12-01.title, school.lesson.lesson-g12-phys-1-1-01.name, school.lesson.lesson-g12-phys-1-1-02.name
school.lesson.lesson-g12-phys-1-1-03.name, school.lesson.lesson-g12-phys-1-1-04.name, school.lesson.lesson-g12-phys-1-1-05.name, school.lesson.lesson-g12-phys-1-1-06.name, school.lesson.lesson-g12-phys-1-1-07.name, school.lesson.lesson-g12-phys-1-1-08.name
school.lesson.lesson-g12-phys-1-1-09.name, school.lesson.lesson-g12-phys-1-1-10.name, school.lesson.lesson-g12-phys-1-1-11.name, school.lesson.lesson-g12-phys-1-1-12.name, school.lesson.lesson-g12-phys-1-1-13.name, school.lesson.lesson-g12-phys-1-1-14.name
school.lesson.lesson-g12-phys-1-1-15.name, school.lesson.lesson-g12-phys-1-1-16.name, school.lesson.lesson-g12-phys-1-1-17.name, school.lesson.lesson-g12-phys-1-1-18.name, school.lesson.lesson-g12-phys-1-1-19.name, school.lesson.lesson-g12-phys-1-1-20.name
school.lesson.lesson-g12-phys-1-1-21.name, school.lesson.lesson-g12-phys-1-2-01.name, school.lesson.lesson-g12-phys-1-2-02.name, school.lesson.lesson-g12-phys-1-2-03.name, school.lesson.lesson-g12-phys-1-2-04.name, school.lesson.lesson-g12-phys-1-2-05.name
school.lesson.lesson-g12-phys-1-2-06.name, school.lesson.lesson-g12-phys-1-2-07.name, school.lesson.lesson-g12-phys-1-2-08.name, school.lesson.lesson-g12-phys-1-2-09.name, school.lesson.lesson-g12-phys-1-2-10.name, school.lesson.lesson-g12-phys-1-2-11.name
school.lesson.lesson-g12-phys-1-2-12.name, school.lesson.lesson-g12-phys-1-2-13.name, school.lesson.lesson-g12-phys-1-2-14.name, school.lesson.lesson-g12-phys-1-2-15.name, school.lesson.lesson-g12-phys-1-2-16.name, school.lesson.lesson-g12-phys-1-2-17.name
school.lesson.lesson-g12-phys-1-2-18.name, school.lesson.lesson-g12-phys-1-2-19.name, school.lesson.lesson-g12-phys-1-2-20.name, school.lesson.lesson-g12-phys-1-2-21.name, school.lesson.lesson-g12-phys-1-2-22.name, school.lesson.lesson-g12-phys-1-3-01.name
school.lesson.lesson-g12-phys-1-3-02.name, school.lesson.lesson-g12-phys-1-3-03.name, school.lesson.lesson-g12-phys-1-3-04.name, school.lesson.lesson-g12-phys-1-3-05.name, school.lesson.lesson-g12-phys-1-3-06.name, school.lesson.lesson-g12-phys-1-3-07.name
school.lesson.lesson-g12-phys-1-3-08.name, school.lesson.lesson-g12-phys-1-3-09.name, school.lesson.lesson-g12-phys-1-3-10.name, school.lesson.lesson-g12-phys-1-3-11.name, school.lesson.lesson-g12-phys-1-3-12.name, school.lesson.lesson-g12-phys-1-3-13.name
school.lesson.lesson-g12-phys-1-3-14.name, school.lesson.lesson-g12-phys-1-3-15.name, school.lesson.lesson-g12-phys-1-3-16.name, school.lesson.lesson-g12-phys-1-3-17.name, school.lesson.lesson-g9-islamic-1-0-00.title, school.lesson.lesson-g9-islamic-1-0-01.title
school.lesson.lesson-g9-islamic-1-1-01.title, school.lesson.lesson-g9-islamic-1-1-02.title, school.lesson.lesson-g9-islamic-1-1-03.title, school.lesson.lesson-g9-islamic-1-1-04.title, school.lesson.lesson-g9-islamic-1-1-05.title, school.lesson.lesson-g9-islamic-1-1-06.title
school.lesson.lesson-g9-islamic-1-2-01.title, school.lesson.lesson-g9-islamic-1-2-02.title, school.lesson.lesson-g9-islamic-1-2-03.title, school.lesson.lesson-g9-islamic-1-2-04.title, school.lesson.lesson-g9-islamic-1-2-05.title, school.lesson.lesson-g9-islamic-1-2-06.title
school.lesson.lesson-g9-islamic-1-3-01.title, school.lesson.lesson-g9-islamic-1-3-02.title, school.lesson.lesson-g9-islamic-1-3-03.title, school.lesson.lesson-g9-islamic-1-3-04.title, school.lesson.lesson-g9-islamic-1-3-05.title, school.lesson.lesson-g9-islamic-1-3-06.title
school.lesson.lesson-g9-islamic-2-4-01.title, school.lesson.lesson-g9-islamic-2-4-02.title, school.lesson.lesson-g9-islamic-2-4-03.title, school.lesson.lesson-g9-islamic-2-4-04.title, school.lesson.lesson-g9-islamic-2-4-05.title, school.lesson.lesson-g9-islamic-2-4-06.title
school.lesson.lesson-g9-islamic-2-5-01.title, school.lesson.lesson-g9-islamic-2-5-02.title, school.lesson.lesson-g9-islamic-2-5-03.title, school.lesson.lesson-g9-islamic-2-5-04.title, school.lesson.lesson-g9-islamic-2-5-05.title, school.lesson.lesson-g9-islamic-2-5-06.title
school.lesson.lesson-g9-islamic-2-6-01.title, school.term.term-g12-gram-sci-p1.name, school.term.term-grade-12-english-obaidi-t1.name, school.unit.unit-g12-english-obaidi-p1-0.title, school.unit.unit-g12-english-obaidi-p1-1.title, school.unit.unit-g12-english-obaidi-p1-2.title
school.unit.unit-g12-english-obaidi-p1-3.title, school.unit.unit-g12-english-obaidi-p1-4.title, school.unit.unit-g12-english-obaidi-p1-5.title, school.unit.unit-g12-gram-p1-1.title, school.unit.unit-g12-gram-p1-2.title, school.unit.unit-g12-gram-p1-3.title
school.unit.unit-g12-lit-2027-01.title, school.unit.unit-g12-lit-2027-02.title, school.unit.unit-g12-lit-2027-03.title, school.unit.unit-g12-lit-2027-04.title, school.unit.unit-g12-lit-2027-05.title, school.unit.unit-g12-lit-2027-06.title
school.unit.unit-g12-lit-2027-07.title, school.unit.unit-g12-lit-2027-08.title, school.unit.unit-g12-lit-2027-09.title, school.unit.unit-g12-lit-2027-10.title, school.unit.unit-g12-lit-2027-11.title, school.unit.unit-g12-lit-2027-12.title
school.unit.unit-g9-islamic-0.title, school.unit.unit-g9-islamic-1.title, school.unit.unit-g9-islamic-2.title, school.unit.unit-g9-islamic-3.title, school.unit.unit-g9-islamic-4.title, school.unit.unit-g9-islamic-5.title
school.unit.unit-g9-islamic-6.title
```

#### Admin-only keys — Arabic (354)

The Arabic set is the English set above minus `admin.nav.v2.recaptcha`, which is absent from all three Arabic base catalogs.

```text
admin.auto.reports, admin.nav.reports, admin.nav.v2.adventure, admin.nav.v2.agents, admin.nav.v2.ai_providers, admin.nav.v2.ai_roleplay
admin.nav.v2.app_content, admin.nav.v2.apple_purchases, admin.nav.v2.approvals, admin.nav.v2.breadcrumb, admin.nav.v2.browse, admin.nav.v2.catalogue
admin.nav.v2.chat, admin.nav.v2.clear_search, admin.nav.v2.close_navigation, admin.nav.v2.collapse_section, admin.nav.v2.commerce, admin.nav.v2.community
admin.nav.v2.competition, admin.nav.v2.content, admin.nav.v2.content_library, admin.nav.v2.contributions_gifts, admin.nav.v2.docs, admin.nav.v2.economy
admin.nav.v2.economy_game, admin.nav.v2.engagement, admin.nav.v2.expand_section, admin.nav.v2.impersonating, admin.nav.v2.inbox, admin.nav.v2.integrations
admin.nav.v2.language_courses, admin.nav.v2.learners, admin.nav.v2.lesson_answers, admin.nav.v2.loading, admin.nav.v2.locations, admin.nav.v2.main
admin.nav.v2.marketplace, admin.nav.v2.marketplace_settings, admin.nav.v2.matching_pages, admin.nav.v2.monitoring, admin.nav.v2.no_matches, admin.nav.v2.page_sections
admin.nav.v2.pay_methods, admin.nav.v2.payment_settings, admin.nav.v2.payments, admin.nav.v2.payments_to_review, admin.nav.v2.people, admin.nav.v2.platform
admin.nav.v2.pro_plans, admin.nav.v2.pro_refunds, admin.nav.v2.reviews, admin.nav.v2.sales, admin.nav.v2.school_curriculum, admin.nav.v2.schools_teachers
admin.nav.v2.structure, admin.nav.v2.subscribers, admin.nav.v2.subscriptions, admin.nav.v2.support, admin.nav.v2.teacher_dashboard, admin.nav.v2.user_blocks
admin.profile.security, admin.profile.title, school.lesson.lesson-g12-english-obaidi-p1-01.title, school.lesson.lesson-g12-english-obaidi-p1-02.title, school.lesson.lesson-g12-english-obaidi-p1-03.title, school.lesson.lesson-g12-english-obaidi-p1-04.title
school.lesson.lesson-g12-english-obaidi-p1-05.title, school.lesson.lesson-g12-english-obaidi-p1-06.title, school.lesson.lesson-g12-english-obaidi-p1-07.title, school.lesson.lesson-g12-english-obaidi-p1-08.title, school.lesson.lesson-g12-english-obaidi-p1-09.title, school.lesson.lesson-g12-english-obaidi-p1-10.title
school.lesson.lesson-g12-english-obaidi-p1-11.title, school.lesson.lesson-g12-english-obaidi-p1-12.title, school.lesson.lesson-g12-english-obaidi-p1-13.title, school.lesson.lesson-g12-english-obaidi-p1-14.title, school.lesson.lesson-g12-english-obaidi-p1-15.title, school.lesson.lesson-g12-english-obaidi-p1-16.title
school.lesson.lesson-g12-english-obaidi-p1-17.title, school.lesson.lesson-g12-english-obaidi-p1-18.title, school.lesson.lesson-g12-english-obaidi-p1-19.title, school.lesson.lesson-g12-english-obaidi-p1-20.title, school.lesson.lesson-g12-english-obaidi-p1-21.title, school.lesson.lesson-g12-english-obaidi-p1-22.title
school.lesson.lesson-g12-english-obaidi-p1-23.title, school.lesson.lesson-g12-english-obaidi-p1-24.title, school.lesson.lesson-g12-english-obaidi-p1-25.title, school.lesson.lesson-g12-english-obaidi-p1-26.title, school.lesson.lesson-g12-english-obaidi-p1-27.title, school.lesson.lesson-g12-english-obaidi-p1-28.title
school.lesson.lesson-g12-english-obaidi-p1-29.title, school.lesson.lesson-g12-english-obaidi-p1-30.title, school.lesson.lesson-g12-english-obaidi-p1-31.title, school.lesson.lesson-g12-english-obaidi-p1-32.title, school.lesson.lesson-g12-english-obaidi-p1-33.title, school.lesson.lesson-g12-english-obaidi-p1-34.title
school.lesson.lesson-g12-english-obaidi-p1-35.title, school.lesson.lesson-g12-english-obaidi-p1-36.title, school.lesson.lesson-g12-english-obaidi-p1-37.title, school.lesson.lesson-g12-english-obaidi-p1-38.title, school.lesson.lesson-g12-english-obaidi-p1-39.title, school.lesson.lesson-g12-english-obaidi-p1-40.title
school.lesson.lesson-g12-english-obaidi-p1-41.title, school.lesson.lesson-g12-english-obaidi-p1-42.title, school.lesson.lesson-g12-english-obaidi-p1-43.title, school.lesson.lesson-g12-english-obaidi-p1-44.title, school.lesson.lesson-g12-english-obaidi-p1-45.title, school.lesson.lesson-g12-english-obaidi-p1-46.title
school.lesson.lesson-g12-english-obaidi-p1-47.title, school.lesson.lesson-g12-english-obaidi-p1-48.title, school.lesson.lesson-g12-english-obaidi-p1-49.title, school.lesson.lesson-g12-english-obaidi-p1-50.title, school.lesson.lesson-g12-english-obaidi-p1-51.title, school.lesson.lesson-g12-english-obaidi-p1-52.title
school.lesson.lesson-g12-english-obaidi-p1-53.title, school.lesson.lesson-g12-english-obaidi-p1-54.title, school.lesson.lesson-g12-english-obaidi-p1-55.title, school.lesson.lesson-g12-english-obaidi-p1-56.title, school.lesson.lesson-g12-english-obaidi-p1-57.title, school.lesson.lesson-g12-english-obaidi-p1-58.title
school.lesson.lesson-g12-english-obaidi-p1-59.title, school.lesson.lesson-g12-english-obaidi-p1-60.title, school.lesson.lesson-g12-english-obaidi-p1-61.title, school.lesson.lesson-g12-english-obaidi-p1-62.title, school.lesson.lesson-g12-english-obaidi-p1-63.title, school.lesson.lesson-g12-english-obaidi-p1-64.title
school.lesson.lesson-g12-english-obaidi-p1-65.title, school.lesson.lesson-g12-english-obaidi-p1-66.title, school.lesson.lesson-g12-english-obaidi-p1-67.title, school.lesson.lesson-g12-english-obaidi-p1-68.title, school.lesson.lesson-g12-english-obaidi-p1-69.title, school.lesson.lesson-g12-english-obaidi-p1-70.title
school.lesson.lesson-g12-gram-p1-1-01.title, school.lesson.lesson-g12-gram-p1-1-02.title, school.lesson.lesson-g12-gram-p1-1-03.title, school.lesson.lesson-g12-gram-p1-1-04.title, school.lesson.lesson-g12-gram-p1-1-05.title, school.lesson.lesson-g12-gram-p1-1-06.title
school.lesson.lesson-g12-gram-p1-1-07.title, school.lesson.lesson-g12-gram-p1-1-08.title, school.lesson.lesson-g12-gram-p1-1-09.title, school.lesson.lesson-g12-gram-p1-1-10.title, school.lesson.lesson-g12-gram-p1-2-01.title, school.lesson.lesson-g12-gram-p1-2-02.title
school.lesson.lesson-g12-gram-p1-2-03.title, school.lesson.lesson-g12-gram-p1-2-04.title, school.lesson.lesson-g12-gram-p1-2-05.title, school.lesson.lesson-g12-gram-p1-2-06.title, school.lesson.lesson-g12-gram-p1-2-07.title, school.lesson.lesson-g12-gram-p1-2-08.title
school.lesson.lesson-g12-gram-p1-2-09.title, school.lesson.lesson-g12-gram-p1-2-10.title, school.lesson.lesson-g12-gram-p1-2-11.title, school.lesson.lesson-g12-gram-p1-2-12.title, school.lesson.lesson-g12-gram-p1-2-13.title, school.lesson.lesson-g12-gram-p1-2-14.title
school.lesson.lesson-g12-gram-p1-3-01.title, school.lesson.lesson-g12-gram-p1-3-02.title, school.lesson.lesson-g12-gram-p1-3-03.title, school.lesson.lesson-g12-gram-p1-3-04.title, school.lesson.lesson-g12-gram-p1-3-05.title, school.lesson.lesson-g12-gram-p1-3-06.title
school.lesson.lesson-g12-gram-p1-3-07.title, school.lesson.lesson-g12-gram-p1-3-08.title, school.lesson.lesson-g12-gram-p1-3-09.title, school.lesson.lesson-g12-gram-p1-3-10.title, school.lesson.lesson-g12-gram-p1-3-11.title, school.lesson.lesson-g12-gram-p1-3-12.title
school.lesson.lesson-g12-gram-p1-3-13.title, school.lesson.lesson-g12-gram-p1-3-14.title, school.lesson.lesson-g12-gram-p1-3-15.title, school.lesson.lesson-g12-gram-p1-3-16.title, school.lesson.lesson-g12-gram-p1-3-17.title, school.lesson.lesson-g12-gram-p1-3-18.title
school.lesson.lesson-g12-gram-p1-3-19.title, school.lesson.lesson-g12-gram-p1-3-20.title, school.lesson.lesson-g12-gram-p1-3-21.title, school.lesson.lesson-g12-lit-01-01.title, school.lesson.lesson-g12-lit-01-02.title, school.lesson.lesson-g12-lit-01-03.title
school.lesson.lesson-g12-lit-01-04.title, school.lesson.lesson-g12-lit-01-05.title, school.lesson.lesson-g12-lit-01-06.title, school.lesson.lesson-g12-lit-01-07.title, school.lesson.lesson-g12-lit-01-08.title, school.lesson.lesson-g12-lit-01-09.title
school.lesson.lesson-g12-lit-01-10.title, school.lesson.lesson-g12-lit-02-01.title, school.lesson.lesson-g12-lit-02-02.title, school.lesson.lesson-g12-lit-02-03.title, school.lesson.lesson-g12-lit-02-04.title, school.lesson.lesson-g12-lit-02-05.title
school.lesson.lesson-g12-lit-02-06.title, school.lesson.lesson-g12-lit-02-07.title, school.lesson.lesson-g12-lit-03-01.title, school.lesson.lesson-g12-lit-03-02.title, school.lesson.lesson-g12-lit-03-03.title, school.lesson.lesson-g12-lit-03-04.title
school.lesson.lesson-g12-lit-04-01.title, school.lesson.lesson-g12-lit-04-02.title, school.lesson.lesson-g12-lit-04-03.title, school.lesson.lesson-g12-lit-04-04.title, school.lesson.lesson-g12-lit-04-05.title, school.lesson.lesson-g12-lit-04-06.title
school.lesson.lesson-g12-lit-04-07.title, school.lesson.lesson-g12-lit-05-01.title, school.lesson.lesson-g12-lit-05-02.title, school.lesson.lesson-g12-lit-05-03.title, school.lesson.lesson-g12-lit-05-04.title, school.lesson.lesson-g12-lit-05-05.title
school.lesson.lesson-g12-lit-05-06.title, school.lesson.lesson-g12-lit-06-01.title, school.lesson.lesson-g12-lit-06-02.title, school.lesson.lesson-g12-lit-06-03.title, school.lesson.lesson-g12-lit-06-04.title, school.lesson.lesson-g12-lit-07-01.title
school.lesson.lesson-g12-lit-07-02.title, school.lesson.lesson-g12-lit-07-03.title, school.lesson.lesson-g12-lit-07-04.title, school.lesson.lesson-g12-lit-08-01.title, school.lesson.lesson-g12-lit-08-02.title, school.lesson.lesson-g12-lit-08-03.title
school.lesson.lesson-g12-lit-08-04.title, school.lesson.lesson-g12-lit-09-01.title, school.lesson.lesson-g12-lit-09-02.title, school.lesson.lesson-g12-lit-10-01.title, school.lesson.lesson-g12-lit-10-02.title, school.lesson.lesson-g12-lit-10-03.title
school.lesson.lesson-g12-lit-11-01.title, school.lesson.lesson-g12-lit-11-02.title, school.lesson.lesson-g12-lit-12-01.title, school.lesson.lesson-g12-phys-1-1-01.name, school.lesson.lesson-g12-phys-1-1-02.name, school.lesson.lesson-g12-phys-1-1-03.name
school.lesson.lesson-g12-phys-1-1-04.name, school.lesson.lesson-g12-phys-1-1-05.name, school.lesson.lesson-g12-phys-1-1-06.name, school.lesson.lesson-g12-phys-1-1-07.name, school.lesson.lesson-g12-phys-1-1-08.name, school.lesson.lesson-g12-phys-1-1-09.name
school.lesson.lesson-g12-phys-1-1-10.name, school.lesson.lesson-g12-phys-1-1-11.name, school.lesson.lesson-g12-phys-1-1-12.name, school.lesson.lesson-g12-phys-1-1-13.name, school.lesson.lesson-g12-phys-1-1-14.name, school.lesson.lesson-g12-phys-1-1-15.name
school.lesson.lesson-g12-phys-1-1-16.name, school.lesson.lesson-g12-phys-1-1-17.name, school.lesson.lesson-g12-phys-1-1-18.name, school.lesson.lesson-g12-phys-1-1-19.name, school.lesson.lesson-g12-phys-1-1-20.name, school.lesson.lesson-g12-phys-1-1-21.name
school.lesson.lesson-g12-phys-1-2-01.name, school.lesson.lesson-g12-phys-1-2-02.name, school.lesson.lesson-g12-phys-1-2-03.name, school.lesson.lesson-g12-phys-1-2-04.name, school.lesson.lesson-g12-phys-1-2-05.name, school.lesson.lesson-g12-phys-1-2-06.name
school.lesson.lesson-g12-phys-1-2-07.name, school.lesson.lesson-g12-phys-1-2-08.name, school.lesson.lesson-g12-phys-1-2-09.name, school.lesson.lesson-g12-phys-1-2-10.name, school.lesson.lesson-g12-phys-1-2-11.name, school.lesson.lesson-g12-phys-1-2-12.name
school.lesson.lesson-g12-phys-1-2-13.name, school.lesson.lesson-g12-phys-1-2-14.name, school.lesson.lesson-g12-phys-1-2-15.name, school.lesson.lesson-g12-phys-1-2-16.name, school.lesson.lesson-g12-phys-1-2-17.name, school.lesson.lesson-g12-phys-1-2-18.name
school.lesson.lesson-g12-phys-1-2-19.name, school.lesson.lesson-g12-phys-1-2-20.name, school.lesson.lesson-g12-phys-1-2-21.name, school.lesson.lesson-g12-phys-1-2-22.name, school.lesson.lesson-g12-phys-1-3-01.name, school.lesson.lesson-g12-phys-1-3-02.name
school.lesson.lesson-g12-phys-1-3-03.name, school.lesson.lesson-g12-phys-1-3-04.name, school.lesson.lesson-g12-phys-1-3-05.name, school.lesson.lesson-g12-phys-1-3-06.name, school.lesson.lesson-g12-phys-1-3-07.name, school.lesson.lesson-g12-phys-1-3-08.name
school.lesson.lesson-g12-phys-1-3-09.name, school.lesson.lesson-g12-phys-1-3-10.name, school.lesson.lesson-g12-phys-1-3-11.name, school.lesson.lesson-g12-phys-1-3-12.name, school.lesson.lesson-g12-phys-1-3-13.name, school.lesson.lesson-g12-phys-1-3-14.name
school.lesson.lesson-g12-phys-1-3-15.name, school.lesson.lesson-g12-phys-1-3-16.name, school.lesson.lesson-g12-phys-1-3-17.name, school.lesson.lesson-g9-islamic-1-0-00.title, school.lesson.lesson-g9-islamic-1-0-01.title, school.lesson.lesson-g9-islamic-1-1-01.title
school.lesson.lesson-g9-islamic-1-1-02.title, school.lesson.lesson-g9-islamic-1-1-03.title, school.lesson.lesson-g9-islamic-1-1-04.title, school.lesson.lesson-g9-islamic-1-1-05.title, school.lesson.lesson-g9-islamic-1-1-06.title, school.lesson.lesson-g9-islamic-1-2-01.title
school.lesson.lesson-g9-islamic-1-2-02.title, school.lesson.lesson-g9-islamic-1-2-03.title, school.lesson.lesson-g9-islamic-1-2-04.title, school.lesson.lesson-g9-islamic-1-2-05.title, school.lesson.lesson-g9-islamic-1-2-06.title, school.lesson.lesson-g9-islamic-1-3-01.title
school.lesson.lesson-g9-islamic-1-3-02.title, school.lesson.lesson-g9-islamic-1-3-03.title, school.lesson.lesson-g9-islamic-1-3-04.title, school.lesson.lesson-g9-islamic-1-3-05.title, school.lesson.lesson-g9-islamic-1-3-06.title, school.lesson.lesson-g9-islamic-2-4-01.title
school.lesson.lesson-g9-islamic-2-4-02.title, school.lesson.lesson-g9-islamic-2-4-03.title, school.lesson.lesson-g9-islamic-2-4-04.title, school.lesson.lesson-g9-islamic-2-4-05.title, school.lesson.lesson-g9-islamic-2-4-06.title, school.lesson.lesson-g9-islamic-2-5-01.title
school.lesson.lesson-g9-islamic-2-5-02.title, school.lesson.lesson-g9-islamic-2-5-03.title, school.lesson.lesson-g9-islamic-2-5-04.title, school.lesson.lesson-g9-islamic-2-5-05.title, school.lesson.lesson-g9-islamic-2-5-06.title, school.lesson.lesson-g9-islamic-2-6-01.title
school.term.term-g12-gram-sci-p1.name, school.term.term-grade-12-english-obaidi-t1.name, school.unit.unit-g12-english-obaidi-p1-0.title, school.unit.unit-g12-english-obaidi-p1-1.title, school.unit.unit-g12-english-obaidi-p1-2.title, school.unit.unit-g12-english-obaidi-p1-3.title
school.unit.unit-g12-english-obaidi-p1-4.title, school.unit.unit-g12-english-obaidi-p1-5.title, school.unit.unit-g12-gram-p1-1.title, school.unit.unit-g12-gram-p1-2.title, school.unit.unit-g12-gram-p1-3.title, school.unit.unit-g12-lit-2027-01.title
school.unit.unit-g12-lit-2027-02.title, school.unit.unit-g12-lit-2027-03.title, school.unit.unit-g12-lit-2027-04.title, school.unit.unit-g12-lit-2027-05.title, school.unit.unit-g12-lit-2027-06.title, school.unit.unit-g12-lit-2027-07.title
school.unit.unit-g12-lit-2027-08.title, school.unit.unit-g12-lit-2027-09.title, school.unit.unit-g12-lit-2027-10.title, school.unit.unit-g12-lit-2027-11.title, school.unit.unit-g12-lit-2027-12.title, school.unit.unit-g9-islamic-0.title
school.unit.unit-g9-islamic-1.title, school.unit.unit-g9-islamic-2.title, school.unit.unit-g9-islamic-3.title, school.unit.unit-g9-islamic-4.title, school.unit.unit-g9-islamic-5.title, school.unit.unit-g9-islamic-6.title
```

#### App-only keys

None in the base JSON catalogs.

### Runtime fallback files (not counted in the base-catalog parity totals)

- Web `fallback.js` + `fallback.extra.js`: 198 paired en/ar keys (105 + 93); 103 are absent from the base catalog and are supplied by runtime fallback. `fallback.extra.js` has 93 keys, matching the 93 en/ar key pairs in API migration `2026-10-07-i18n-missing-keys.sql`.
- Web `ar-ui.js`: 113 `arabicUi` keys, of which 20 have no counterpart in the Web English catalog or English fallback: `stories.checkAgain`, `stories.saveError`, `stories.courseAccess`, `stories.back`, `stories.lines`, `stories.translation`, `stories.audioError`, `stories.noContent`, `stories.check`, `stories.finishReading`, `stories.saving`, `stories.complete`, `stories.completed`, `stories.saved`, `stories.backUnit`, `calm.dailySpace`, `calm.bodyDescription`, `calm.ledgerDescription`, `calm.workDescription`, `calm.widgetsDescription`. English Web currently has no corresponding value for these keys; the Arabic-only override can render in Arabic while English falls through to the raw key.
- Web `ar-ui.js` also has 458 unique literal-source `arabicText` mappings (459 entries; the key `Erydu` occurs twice); these are not namespaced keys.
- App `lib/core/i18n/app_strings.dart` supplies 59 additional keys not present in `assets/i18n/en.json` / `ar.json`; these are runtime Dart fallbacks, not missing runtime translations.
- Admin `src/i18n/admin-ar.json` is a 5,996-entry literal-phrase dictionary consumed by `translateAdminText`, not a namespaced key catalog, so it was not added to the base key-set counts.
- API migration `2026-10-08-setup-i18n.sql` contains 48 en/ar setup-key pairs. The live `translations` table and current API response were not inspected.

### RTL and source behavior verified on main

- Web `src/contexts/LocaleContext.jsx`: RTL set contains `ar`, `ku`, `fa`, `ur`, `he`, but `UI_LANGS` and `readLang/setLang` permit only `ar` and `en`; only Arabic is currently selectable as an RTL UI language.
- Admin `src/contexts/LocaleContext.jsx`: `isRtl` is true only for `ar` and `ku`; Persian, Urdu, and Hebrew are not RTL there.
- App `lib/providers/locale_provider.dart`: saved non-`ar`/`en` placeholders mark only `ku` and `fa` RTL; after language metadata loads, direction follows `Language.isRtl`. The bundled fallback for every non-Arabic code is English, not a dedicated `fa/ku/ur/he` catalog.
- API `services/translateService.js` uses the public Google Translate endpoint; an unexpected provider payload returns source text and a request failure returns `null`. This behavior was read, not executed.

### Scope, checks, and limitations

- Client scopes were read fresh: Web F12 may edit only `src/pages/legal/**`; Admin F12 only `src/pages/i18n/**`; App F12 only `lib/screens/legal/**`. No client locale files were edited. Root `STATUS.md` is absent in all four repositories.
- Checks run: parsed all five JSON catalogs; computed exact per-language key/value differences; verified Admin catalog UTF-8 byte count against Git tree size; read fallback/RTL source and static migration files; freeze-label searches returned zero in all four repos. GitHub Actions `agent-scope` for commit `c9ad6c0272568506eb867b1cf23ac567e3a04d54` completed with `success`; no build/test workflow result was returned.
- **not run:** npm, Flutter, builds, tests, runtime/browser/device checks, live API calls, database reads, migrations, deploys, merges, approvals, or main pushes.
- Next: owner agents should triage the three linked handoff issues, decide which platform-only keys are intentionally local, and run their normal repo checks for any catalog/code changes. The owner should review PR #275; no production action is requested.


### Revalidation — 2026-11-08

- Re-fetched all five base catalog files. Their blob SHAs exactly match the 2026-11-05 source list above; therefore the base counts, eight Admin Arabic gaps, one Arabic-only extra in Web/App, and 96 Web-only / 355 Admin-only / zero App-only cross-platform differences remain unchanged.
- Re-read the runtime fallback sources and recalculated their key counts:
  - Web `fallback.js`: 105 en/ar pairs; `fallback.extra.js`: 93 pairs; total 198, of which 103 are absent from the Web base catalog.
  - Web `ar-ui.js`: 113 `arabicUi` keys; 20 have no English counterpart in the Web base catalog or fallback. Its `arabicText` map has 459 entries / 458 unique source keys (`Erydu` is duplicated). This corrects the earlier 448 figure.
  - Admin `admin-ar.json`: 5,996 literal-phrase entries.
  - App `app_strings.dart`: 59 unique fallback keys are absent from the English/Arabic JSON bundles.
- The Web and App static catalog directories contain only `en.json` and `ar.json`; Admin's namespaced catalog has `en` and `ar` maps. No top-level API `i18n/` directory exists on `main`. The two API seed migrations contain 93 and 48 matching `en`/`ar` key pairs respectively; neither seed has an en/ar key mismatch. These are static seeds only, not a read of the live `translations` table.
- Runtime-source blob SHAs: Web `fallback.js` `717643c0c48b35db291e8402605996152c4c5549`, `fallback.extra.js` `0b8c1634b045b47a285b8e311f7655c93bfd62db`, `ar-ui.js` `1524cb739e314201e2508be542107700e0ce5bdb`; Admin `admin-ar.json` `971e0d2eb15a35d9d4ea3f28b8a788b35d4e6308`; App `app_strings.dart` `5cd09da5e2bb76112247b80c9a18dff6a81f69a9`; API seed migrations `2026-10-07-i18n-missing-keys.sql` `84b3b34e5790b119ebdb717c6838f849f31629b0` and `2026-10-08-setup-i18n.sql` `a79ae9a4b5b3faf69e67eb8016e7ff2b3d4cee4a`.
- Only static `en` and `ar` catalogs/seeds were available for comparison. Live API dictionaries, live database rows, and any server-provided additional language catalogs remain unverified.


### Revalidation — 2026-11-09 (per-language cross-platform parity)

- Freeze check: **not frozen**. Open-issue and open-PR searches for the exact `freeze` label returned zero results in all four repositories.
- Re-fetched the five base static catalogs from each repository's `main`. Their blob SHAs remain identical to the 2026-11-05 audit: Web en `dba114318b50f2cb9d7d70c25d33243bf5106425`, Web ar `a2c6d447b092f1644c6b1a7c142bf5592d12f93b`, Admin `3573cc2c8d5357f25bea71982311c6c5e8edf6e1`, App en `1d970b9a32ac86c98dd6594c0e8037cbda8c9857`, App ar `f9c47cb909c9f2ef52bbb9240b310370375533f9`. The per-platform English/Arabic counts, missing values, Arabic-only extras and equal-value counts in the preceding table therefore remain unchanged.

#### Exact cross-platform key parity by catalog language

| Language key set | Union | Web-only | Admin-only | App-only |
|---|---:|---:|---:|---:|
| English (`en`) | 5,172 | 96 | 355 | 0 |
| Arabic (`ar`) | 5,172 | 96 | 354 | 0 |

- The one-key difference between the English and Arabic Admin-only totals is `admin.nav.v2.recaptcha`: it exists in Admin English with value `reCAPTCHA`, but is absent from Admin Arabic and from both Web and App Arabic catalogs. It is therefore the only one of the eight Admin Arabic omissions that is also absent from every other Arabic base catalog.
- The other seven Admin Arabic omissions are present in both Web and App Arabic catalogs: `common.heartsRatio`, `school.lesson.dqdc.summary`, `school.lesson.dqdc.title`, `school.unit.cacd.title`, `footer.eryduDotCom`, `lang.switch`, and `admin.auto.openai_gpt`.
- Web and App each have the same one Arabic-only extra key, absent from their English maps: `auto.n_failed_to_send_try_again （发送失败，请重试）\\n(Failed to send — try again.)`. The Arabic value is `فشل الإرسال — حاول مجدداً.`.

#### Equal English/Arabic values reclassified

- Web and App each still have six equal-value pairs: `auto.xp` (`XP`), `common.heartsRatio` (`{n} / 5`), `footer.eryduDotCom` (`Erydu.com`), `admin.auto.openai_gpt` (`OpenAI (GPT)`), `admin.studio.xp` (`XP`), and `game.matchMadness` (`Match Madness`). These are a format token, brand/domain/product labels, or XP terminology, not ordinary untranslated sentences.
- Admin still has 249 equal-value pairs. All 249 are `school.lesson.*` or `school.unit.*` content entries whose values contain Arabic; two include Latin scientific notation (Kp/Kc and pH). No ordinary English UI phrase was identified among those equal-value pairs.
- `lang.switch` remains an Admin Arabic omission even though its English-map value is already the Arabic endonym `العربية`; confirm intentionality before changing it. The `dqdc`/ `cacd` values (`dcsa`, `cdas`, `ca`) look placeholder-like and need their content owner to confirm intended source text before translation.

#### Current source behavior and limits

- Current source SHAs: Web `src/contexts/LocaleContext.jsx` `80899eb4212304301ec94ae469f51677dbabaea5`; Admin `src/contexts/LocaleContext.jsx` `65b0780194fdbed2ebae11c2a280d97a48a8b1f2`; App `lib/providers/locale_provider.dart` `6682ae2bbbe52cc408645954fa1a7acdb267faed`; API `services/translateService.js` `5d8a73a941daf5a973fb8fe5f977ea7cf160cacd`. RTL and translation-provider behavior remains as described above; source was read, not executed.
- Root `STATUS.md` was not found in any of the four repositories. Each repo's root `CLAUDE.md` points to `AGENTS.md`. `docs/agents/AGENT-PROMPTS.md` contains the F12 Class B roster entry but no separate detailed F12 role block; the detailed instructions are in this feature brief.
- This is a static source audit only. Live API dictionaries, live database rows, extra server-provided languages, browser/device rendering, npm, Flutter, builds and tests remain unverified/not run.


#### Runtime fallback value audit — 2026-11-09

- Web `fallback.js` + `fallback.extra.js`: **198 unique en/ar pairs** (105 + 93); every pair has both values and no pair has identical English/Arabic text.
- Web `ar-ui.js`: **113** `arabicUi` keys; **20** have no English counterpart in the Web base catalog or either English fallback map. The exact 20 keys are listed in the 2026-11-08 runtime section above. `arabicText` count remains the previously verified **459 entries / 458 unique source keys**; its source blob SHA is unchanged.
- Admin `admin-ar.json`: **5,996** literal phrase mappings. Five values contain no Arabic characters — `Apple`, `GitHub`, `Google`, `Pro`, and `pro` — all brand/product names. Another **249** entries have an Arabic source key mapped to the same Arabic value. Four additional exact key/value matches are the brand labels Apple, GitHub, Google, and Pro; the fifth non-Arabic value is the case variant `pro` mapped to `Pro`.
- App `app_strings.dart`: **59 unique** fallback keys are absent from both bundled JSON catalogs. Each of those 59 has both an English and an Arabic fallback value in the Dart source; no missing language side was found for this fallback-only set.
- These are static-source observations. They do not establish that every runtime caller reaches the intended fallback or that the live API dictionary contains the same values.

### Revalidation — 2026-11-10

- Re-fetched and successfully parsed all five static English/Arabic JSON catalogs from Web, Admin and App. Their blob SHAs still match the 2026-11-05 source list: Web en `dba114318b50f2cb9d7d70c25d33243bf5106425`, Web ar `a2c6d447b092f1644c6b1a7c142bf5592d12f93b`, Admin `3573cc2c8d5357f25bea71982311c6c5e8edf6e1`, App en `1d970b9a32ac86c98dd6594c0e8037cbda8c9857`, App ar `f9c47cb909c9f2ef52bbb9240b310370375533f9`.
- Per-platform key/value results: Web 4817 en / 4818 ar, 0 English keys without Arabic values, 1 Arabic-only extra, 6 identical-value pairs; Admin 5076 en / 5068 ar, 8 missing Arabic values, 0 Arabic-only extras, 249 identical-value pairs; App 4721 en / 4722 ar, 0 missing Arabic values, 1 Arabic-only extra, 6 identical-value pairs.
- Exact cross-platform union: English 5172 keys (Web-only 96, Admin-only 355, App-only 0); Arabic 5172 keys (Web-only 96, Admin-only 354, App-only 0).
- Admin Arabic omissions remain: `common.heartsRatio`, `school.lesson.dqdc.summary`, `school.lesson.dqdc.title`, `school.unit.cacd.title`, `footer.eryduDotCom`, `lang.switch`, `admin.auto.openai_gpt`, `admin.nav.v2.recaptcha`.
- Web and App retain the same Arabic-only extra key: `auto.n_failed_to_send_try_again （发送失败，请重试）\n(Failed to send — try again.)`; its value remains `فشل الإرسال — حاول مجدداً.`.
- The 6 Web/App equal-value pairs remain brand/domain/product/format labels: `auto.xp`, `common.heartsRatio`, `footer.eryduDotCom`, `admin.auto.openai_gpt`, `admin.studio.xp`, `game.matchMadness`. Admin's 249 equal-value pairs remain Arabic school lesson/unit content (including scientific notation), not ordinary English UI phrases.
- Full Web-only and Admin-only key lists and the earlier runtime-fallback/RTL analysis remain in the audit sections above. This revalidation covers the five static `en`/`ar` catalogs only; live API dictionaries, database rows, and any server-provided language catalogs were not inspected. No client source or locale files were changed.
- Checks actually run: JSON parsing; exact per-platform key/value comparisons; per-language cross-platform union/difference counts; source blob SHA comparison. npm, Flutter, builds, tests, runtime/browser/device checks, live API/database checks, migrations and deployment were not run.


### Revalidation — 2026-11-11

- Freeze safety: **not frozen**. Open issue and pull-request searches for the exact `freeze` label returned zero matches across `erydu-api`, `daybook-admin`, `daybook-web`, and `daybook-app`.
- Re-read the four repository `AGENTS.md` files; all four `CLAUDE.md` files; API `docs/agents/SCHEDULE.md`, `scopes.json`, `OWNERSHIP.md`, `FEATURES.md` (F12), `PLAN.md` sections 1, 2, 3, 8 and 9, this feature brief, the F12 roster entry in `AGENT-PROMPTS.md`, and worklog #43. All four root `STATUS.md` files are absent (404).
- Class B budget is 5 tasks / 8 points per day. No F12-authored issue or PR activity updated on 2026-11-11 was found; issue #101 still has no size label, so its point allocation remains unassigned.
- Re-fetched the complete locale directories. Web and App contain only `en.json` and `ar.json` base catalogs. Admin has the `en`/`ar` maps in `admin-keys.json` plus a separate 5,996-entry literal-phrase dictionary `admin-ar.json`; the latter is not a namespaced key catalog.
- All five base catalog blob SHAs remain unchanged:
  - Web en `dba114318b50f2cb9d7d70c25d33243bf5106425`; Web ar `a2c6d447b092f1644c6b1a7c142bf5592d12f93b`.
  - Admin `admin-keys.json` `3573cc2c8d5357f25bea71982311c6c5e8edf6e1`.
  - App en `1d970b9a32ac86c98dd6594c0e8037cbda8c9857`; App ar `f9c47cb909c9f2ef52bbb9240b310370375533f9`.
  - Admin literal dictionary `admin-ar.json` `971e0d2eb15a35d9d4ea3f28b8a788b35d4e6308`.
- Fresh JSON parse and exact key/value comparisons:
  - Web: 4,817 en / 4,818 ar; **0** English keys missing Arabic values; 1 Arabic-only extra; 6 equal-value pairs.
  - Admin: 5,076 en / 5,068 ar; **8** English keys missing Arabic values; 0 Arabic-only extras; 249 equal-value pairs.
  - App: 4,721 en / 4,722 ar; **0** English keys missing Arabic values; 1 Arabic-only extra; 6 equal-value pairs.
- The eight Admin Arabic omissions remain `common.heartsRatio`, `school.lesson.dqdc.summary`, `school.lesson.dqdc.title`, `school.unit.cacd.title`, `footer.eryduDotCom`, `lang.switch`, `admin.auto.openai_gpt`, and `admin.nav.v2.recaptcha`. Their source values and notes are listed in the per-platform coverage section above.
- Web and App still share the same Arabic-only extra key: `auto.n_failed_to_send_try_again （发送失败，请重试）\\n(Failed to send — try again.)`, with Arabic value `فشل الإرسال — حاول مجدداً.`.
- Cross-platform parity is unchanged: English union 5,172 (Web-only 96, Admin-only 355, App-only 0); Arabic union 5,172 (Web-only 96, Admin-only 354, App-only 0). The complete 96-key and 355-key lists remain in the sections above.
- Web/App's six equal values remain `auto.xp`, `common.heartsRatio`, `footer.eryduDotCom`, `admin.auto.openai_gpt`, `admin.studio.xp`, and `game.matchMadness` (format, domain, brand, or product labels). Admin's 249 equal values remain Arabic school lesson/unit content, with two entries containing Latin technical notation.
- Admin `admin-ar.json` has 5,996 literal mappings. Five values contain no Arabic characters: `Apple`, `GitHub`, `Google`, `Pro`, and `pro` (the last maps to `Pro`). There are 249 exact Arabic-key/Arabic-value matches and 253 exact key/value matches in total; the four additional exact matches are the English brand labels Apple, GitHub, Google, and Pro. This corrects the earlier description of all 253 matches as Arabic phrases.
- The full missing/untranslated lists remain in the earlier audit sections. Static base catalogs contain only `en` and `ar`; live API dictionaries, database rows, and additional server-provided languages were not inspected.
- PR state: #275 remains open, non-draft and mergeable, with no discussion comments, submitted reviews or inline review threads. The separate CHEM48 draft PR #308 remains open and was not modified. No second PR was opened.
- Checks actually run: JSON parsing; exact per-platform key/value set comparisons; per-language cross-platform unions and exclusive-key counts; directory listings and blob-SHA comparisons; freeze-label searches; PR review/comment/thread reads.
- Not run: npm, Flutter, builds, tests, new CI, browser/device rendering, runtime RTL/fallback checks, live API/database access, migrations, deployments, merges, approvals, or main-branch pushes.
- Owner action remains: classify the platform-only keys and review the eight Admin Arabic gaps via issues #351–#353; review PR #275. Repeat the audit if any of the five base catalog SHAs changes.


### Revalidation — 2026-11-12

- Safety: **not frozen**. Exact freeze-label searches for open issues and PRs returned zero matches in all four repositories.
- Re-read all four AGENTS.md and CLAUDE.md files; all four root STATUS.md files are absent (404). Re-read API docs/agents/SCHEDULE.md, all four docs/agents/scopes.json files, OWNERSHIP.md, FEATURES.md section F12, this feature brief, the F12 Class B roster entry in AGENT-PROMPTS.md, and PLAN.md sections 1, 2, 3, 8 and 9. AGENT-PROMPTS.md has the F12 roster/budget entry but no separate detailed F12 role block; this feature brief contains the detailed role instructions.
- Class B budget is 5 tasks / 8 points daily. No F12-authored issue or PR activity was updated on 2026-11-12 before this run. Issue #101 remains open and has no size label, so its point allocation is unassigned. The only issue titled WORKLOG: f12-i18n-design is #43.
- PR #275 remains open, non-draft and mergeable; its branch is 9 commits ahead and 4 behind main (diverged). It has zero discussion comments, submitted reviews and inline review threads. Separate F12-authored CHEM48 draft PR #308 is also open and has zero comments/reviews/threads. This pre-existing two-open-PR state exceeds the one-open-PR limit; because #275 is waiting for review and has no requested changes, this run selected step 2d and opened no PR.
- Re-fetched and parsed all five base catalogs plus the Admin literal dictionary. The Web and App locale directories contain only en.json and ar.json; Admin has admin-keys.json (en/ar maps) and a separate admin-ar.json literal-phrase dictionary. All six source blob SHAs remain unchanged:
  - Web en dba114318b50f2cb9d7d70c25d33243bf5106425; Web ar a2c6d447b092f1644c6b1a7c142bf5592d12f93b.
  - Admin admin-keys.json 3573cc2c8d5357f25bea71982311c6c5e8edf6e1; Admin admin-ar.json 971e0d2eb15a35d9d4ea3f28b8a788b35d4e6308.
  - App en 1d970b9a32ac86c98dd6594c0e8037cbda8c9857; App ar f9c47cb909c9f2ef52bbb9240b310370375533f9.
- Fresh per-platform base-catalog comparison:

| Platform | English keys | Arabic keys | English keys missing Arabic | Arabic-only extras | Identical values |
|---|---:|---:|---:|---:|---:|
| Web | 4,817 | 4,818 | 0 | 1 | 6 |
| Admin | 5,076 | 5,068 | 8 | 0 | 249 |
| App | 4,721 | 4,722 | 0 | 1 | 6 |

- Exact cross-platform key unions remain English 5,172 (Web-only 96, Admin-only 355, App-only 0) and Arabic 5,172 (Web-only 96, Admin-only 354, App-only 0). The complete 96 Web-only and 355 Admin-only key lists remain in the audit section above.
- The eight Admin Arabic omissions remain common.heartsRatio, school.lesson.dqdc.summary, school.lesson.dqdc.title, school.unit.cacd.title, footer.eryduDotCom, lang.switch, admin.auto.openai_gpt, and admin.nav.v2.recaptcha. Web and App have no base keys missing Arabic values. Web and App share one Arabic-only extra key: auto.n_failed_to_send_try_again （发送失败，请重试）\n(Failed to send — try again.); its Arabic value is فشل الإرسال — حاول مجدداً.
- Value-level classification: Web and App each have six identical en/ar values (auto.xp, common.heartsRatio, footer.eryduDotCom, admin.auto.openai_gpt, admin.studio.xp, game.matchMadness), all format/brand/product labels rather than ordinary English sentences. Admin's 249 identical base-map values all contain Arabic and are school lesson/unit content (two include Latin scientific notation Kp/Kc and pH); none is an untranslated English sentence.
- lang.switch is a target-language endonym in Web and App, not an untranslated string: English map value العربية, Arabic map value English. Admin's Arabic map is missing this key; its English-map value is العربية, already tracked in owner-admin issue #352 for confirmation.
- Web and App each have 10 Arabic values without Arabic-script characters: the six format/brand/product labels above, lang.switch (the intentional target-language endonym), and three placeholder-like values: school.lesson.dqdc.summary = casd, school.lesson.dqdc.title = acdas, and school.unit.cacd.title = cdc. Their English-map values are dcsa, cdas, and ca respectively. These are not natural-language source strings; do not machine-translate them. They need curriculum/content-owner confirmation. Admin's corresponding English values are dcsa, cdas, and ca, while its Arabic map omits those keys; this placeholder concern is already noted in #352.
- Admin admin-ar.json contains 5,996 literal mappings. Its five values without Arabic characters are the product/brand names Apple, GitHub, Google, Pro and pro→Pro; it is not a namespaced key catalog and was not included in base-key parity totals.
- No empty Arabic values or values equal to their raw key were found in the three base Arabic maps. No unambiguous untranslated English UI sentence was found among present base Arabic values; the missing Admin entries and placeholder-like source strings are listed separately above.
- Checks actually run: parsed all six JSON files; computed per-platform missing/extra/equal-value sets, per-language cross-platform unions/exclusive keys, no-Arabic-script values, raw-key/empty values, and verified directory contents and all six blob SHAs. No client locale or application source was modified.
- Not run: npm, Flutter, builds, tests, new CI, browser/device rendering, runtime RTL/fallback checks, live API/database access, migrations, deployments, merges, approvals, or main-branch pushes.
- Owner action remains: review PR #275; triage owner handoffs #351–#353, including the three placeholder-like values and eight Admin Arabic omissions. Repeat the static comparison only if one of the six catalog/dictionary SHAs changes.


### Revalidation — 2026-11-13

- Safety: **not frozen**. Exact freeze searches for open issues and open PRs returned zero matches in all four repositories.
- Work selection: step 2d. F12 PR #275 is open, non-draft and waiting for review, with no discussion comments, submitted reviews or inline review threads. F12-authored CHEM48 PR #308 is also open but remains a draft; it was not touched. No new PR was opened.
- Class B budget: maximum 5 tasks / 8 points daily. No F12-authored issue or PR activity dated 2026-11-13 was found before this run. Issue #101 still has no size label, so its point allocation remains unassigned.
- Re-read all four AGENTS.md, all four CLAUDE.md, all four docs/agents/scopes.json, API docs/agents/SCHEDULE.md, OWNERSHIP.md, FEATURES.md (F12), this feature brief, the F12 roster entry in AGENT-PROMPTS.md, PLAN.md sections 1, 2, 3, 8 and 9, and worklog #43. All four root STATUS.md files return 404. API F12 scope remains the three legal/translation route/service files plus this feature note; client F12 scopes remain Admin src/pages/i18n/**, Web src/pages/legal/**, and App lib/screens/legal/**.
- Re-fetched and parsed the five base catalog files and the separate Admin literal dictionary. All six blob SHAs are unchanged: Web en dba114318b50f2cb9d7d70c25d33243bf5106425; Web ar a2c6d447b092f1644c6b1a7c142bf5592d12f93b; Admin admin-keys.json 3573cc2c8d5357f25bea71982311c6c5e8edf6e1; Admin admin-ar.json 971e0d2eb15a35d9d4ea3f28b8a788b35d4e6308; App en 1d970b9a32ac86c98dd6594c0e8037cbda8c9857; App ar f9c47cb909c9f2ef52bbb9240b310370375533f9.
- Fresh per-platform counts remain Web 4,817 en / 4,818 ar (0 English keys missing Arabic, 1 Arabic-only extra, 6 identical values); Admin 5,076 / 5,068 (8 missing Arabic, 0 extras, 249 identical values); App 4,721 / 4,722 (0 missing Arabic, 1 Arabic-only extra, 6 identical values).
- The eight Admin Arabic omissions remain common.heartsRatio, school.lesson.dqdc.summary, school.lesson.dqdc.title, school.unit.cacd.title, footer.eryduDotCom, lang.switch, admin.auto.openai_gpt, and admin.nav.v2.recaptcha. Web and App have no English base keys missing Arabic values.
- Cross-platform unions remain English 5,172 (Web-only 96, Admin-only 355, App-only 0) and Arabic 5,172 (Web-only 96, Admin-only 354, App-only 0). The complete 96 Web-only and 355 Admin-only lists remain in the 2026-11-05 audit section above; no App-only keys were found.
- Web and App retain the same single Arabic-only malformed key, auto.n_failed_to_send_try_again with Chinese/English text embedded in its key. Each retains the same six equal en/ar values: auto.xp, common.heartsRatio, footer.eryduDotCom, admin.auto.openai_gpt, admin.studio.xp, and game.matchMadness (format/brand/product labels). Their Arabic maps also have three placeholder-like values (casd, acdas, cdc) and the intentional target-language endonym lang.switch = English; these are not six additional untranslated English sentences. No empty Arabic values or values equal to raw keys were found. Admin's 249 equal values all contain Arabic script; its 5,996-entry literal dictionary still has five non-Arabic brand/product values (Apple, GitHub, Google, Pro, pro→Pro).
- Re-read current translation/RTL source. Web t() still returns the raw key after bundled, fallback and server maps miss; UI_LANGS still permits only ar and en although its RTL set includes ar, ku, fa, ur, he. Admin RTL remains limited to ar and ku. App direction follows server Language.isRtl metadata after language loading, with saved placeholders marking only ku/fa RTL. API translate service and runtime fallback source files were read; behavior was not executed.
- Runtime-source SHAs are unchanged from the prior audit: Web locale context 80899eb4212304301ec94ae469f51677dbabaea5, Admin locale context 65b0780194fdbed2ebae11c2a280d97a48a8b1f2, App locale provider 6682ae2bbbe52cc408645954fa1a7acdb267faed, API translate service 5d8a73a941daf5a973fb8fe5f977ea7cf160cacd, Web fallback 717643c0c48b35db291e8402605996152c4c5549, Web extra fallback 0b8c1634b045b47a285b8e311f7655c93bfd62db, Web Arabic UI map 1524cb739e314201e2508be542107700e0ce5bdb, and App fallback 5cd09da5e2bb76112247b80c9a18dff6a81f69a9.
- Checks actually run: parsed all five base JSON files; computed per-platform key/value, missing/extra/equal, empty/raw-key and non-Arabic-script checks; compared per-language unions and exclusive-key counts; fetched and compared six catalog/dictionary SHAs plus eight runtime-source SHAs; read current locale/translation source; checked freeze labels and PR discussion/reviews/threads. No client locale or application source was changed.
- PR #275 remains 10 commits ahead and 4 behind main (diverged), open, non-draft and reported mergeable. No rebase, force-push, merge or approval was performed. Existing owner handoffs #351–#353 remain open with their respective Web/Admin/App owner labels.
- Not run: npm, Flutter, builds, tests, new CI, browser/device rendering, runtime RTL/fallback checks, live API/database access, migrations, deployments, merges, approvals or main-branch pushes. The successful prior agent-scope workflow #310 applies to commit c438d3e, not to this new revalidation commit.
- Owner action: review PR #275 and decide how to reconcile its 4-commit behind-main state; triage #351–#353, especially the eight Admin Arabic gaps and three placeholder-like values; decide how to handle the pre-existing second F12-authored draft PR #308. Next run: fix new review requests on existing F12 PRs first; otherwise monitor the owner handoffs and repeat the static audit only if one of the six catalog/dictionary SHAs changes.


### Revalidation — 2026-11-14
- Safety: **not frozen**. Exact open `freeze`-label searches for issues and PRs returned zero matches in all four repositories.
- Work selection: step 2d. PR #275 is open, non-draft, and has no discussion comments, submitted reviews, or inline review comments; therefore no review fix was available. The separate F12 CHEM48 PR #308 remains an untouched draft with no comments/reviews. No new PR was opened.
- Re-read all four `AGENTS.md` and `CLAUDE.md` files; API schedule, all four scope files, ownership map, F12 feature map, this feature brief, F12 roster entry, PLAN sections 1/2/3/8/9, and worklog #43. All four root `STATUS.md` files return 404. Client F12 scopes remain Admin `src/pages/i18n/**`, Web `src/pages/legal/**`, and App `lib/screens/legal/**`; no client files were edited.
- Class B limit is 5 tasks / 8 points daily. No F12-authored issue/PR activity dated 2026-11-14 before this run was found. Issue #101 still has no size label, so its point allocation remains unassigned.
- Re-fetched and parsed all five base English/Arabic catalogs and the separate Admin literal dictionary. All six blob SHAs remain unchanged: Web en `dba114318b50f2cb9d7d70c25d33243bf5106425`; Web ar `a2c6d447b092f1644c6b1a7c142bf5592d12f93b`; Admin `admin-keys.json` `3573cc2c8d5357f25bea71982311c6c5e8edf6e1`; Admin `admin-ar.json` `971e0d2eb15a35d9d4ea3f28b8a788b35d4e6308`; App en `1d970b9a32ac86c98dd6594c0e8037cbda8c9857`; App ar `f9c47cb909c9f2ef52bbb9240b310370375533f9`.
- Fresh base-catalog results: Web 4,817 en / 4,818 ar (**0** English keys missing Arabic; **1** Arabic-only extra; **6** equal en/ar values); Admin 5,076 / 5,068 (**8** Arabic omissions; **0** Arabic-only extras; **249** equal values); App 4,721 / 4,722 (**0** English keys missing Arabic; **1** Arabic-only extra; **6** equal values).
- The eight Admin Arabic omissions remain: `common.heartsRatio`, `school.lesson.dqdc.summary`, `school.lesson.dqdc.title`, `school.unit.cacd.title`, `footer.eryduDotCom`, `lang.switch`, `admin.auto.openai_gpt`, and `admin.nav.v2.recaptcha`. Web and App have no English base keys missing Arabic values. Web and App share one Arabic-only malformed key containing Chinese/English text: `auto.n_failed_to_send_try_again （发送失败，请重试）\\n(Failed to send — try again.)`.
- Cross-platform unions remain English 5,172 (Web-only 96, Admin-only 355, App-only 0) and Arabic 5,172 (Web-only 96, Admin-only 354, App-only 0). The full 96 Web-only and 355 Admin-only key lists remain in the 2026-11-05 audit section above; unchanged source SHAs confirm the lists are unchanged.
- Value classification: Web/App each have six equal en/ar values (`auto.xp`, `common.heartsRatio`, `footer.eryduDotCom`, `admin.auto.openai_gpt`, `admin.studio.xp`, `game.matchMadness`), all format/brand/product labels. Their ten Arabic values without Arabic-script characters are those six labels, the intentional target-language endonym `lang.switch = English`, and three placeholder-like school values (`casd`, `acdas`, `cdc`); the corresponding English values are `dcsa`, `cdas`, and `ca`. These are not natural-language source text and need curriculum-owner confirmation, not machine translation. Admin's 249 equal base values all contain Arabic script; its separate 5,996-entry literal dictionary has five non-Arabic values (Apple, GitHub, Google, Pro, and pro→Pro) and 253 exact key/value matches total (249 Arabic phrase matches plus four brand-label matches). No empty or raw-key values were found in the three Arabic base maps.
- Re-read current RTL/translation sources. Web `UI_LANGS` still allows only `ar` and `en` while its RTL set includes `ar/ku/fa/ur/he`; Web `t()` still returns the raw key after all maps miss. Admin direction remains RTL only for `ar` and `ku`, and missing values fall through to the raw key. App saved-locale placeholders mark only `ku` and `fa` RTL until server metadata loads; afterward direction follows `Language.isRtl`. API `translateService.js` still returns source text for unexpected provider payloads and `null` on request failure. Catalog/runtime source SHAs match the 2026-11-13 snapshot.
- Checks actually run: parsed six JSON files; exact per-platform missing/extra/equal-value and no-Arabic-script checks; per-language cross-platform unions/exclusive-key counts; verified all six catalog/dictionary blob SHAs; fetched and read locale/translation source files and compared their SHAs; checked four-repo freeze labels, PR comments/reviews, and branch comparison. PR #275 is 11 commits ahead and 4 behind `main` (diverged), open, non-draft, and reported mergeable.
- Not run: npm, Flutter, builds, tests, new CI, browser/device rendering, runtime RTL/fallback checks, live API/database access, migrations, deployments, merges, approvals, or main-branch pushes. The prior successful agent-scope run #310 applies to commit `c438d3e`, not this new revalidation commit.
- Owner action: review PR #275 and decide how to reconcile its four-commit behind-main state; triage owner handoffs #351–#353 (including the eight Admin Arabic omissions and three placeholder-like source values); decide the state of draft PR #308. Next run: address any new review request on an existing F12 PR first; otherwise monitor #351–#353 and repeat the static comparison only if one of the six catalog/dictionary SHAs changes.

Agent: f12-i18n-design


### Revalidation — 2026-11-15 (corrected per-language key lists)
- Safety: **not frozen**. Open issue/PR searches for the exact `freeze` label returned zero matches in all four repositories. PR #275 has no discussion comments, submitted reviews, or inline review threads; it remains open and non-draft. The separate F12-authored draft PR #308 remains open and untouched. No second PR was opened.
- Selected Step 2d because the existing audit PR is waiting for review and has no requested changes. Issue #101 remains open, oldest actionable F12 issue, with no `size:*` label; the Class B budget is 5 tasks / 8 points daily. No earlier F12 activity dated 2026-11-15 was found.
- Re-fetched and parsed the five base JSON catalogs and the separate Admin literal dictionary. The six base/dictionary SHAs are unchanged: Web en `dba114318b50f2cb9d7d70c25d33243bf5106425`, Web ar `a2c6d447b092f1644c6b1a7c142bf5592d12f93b`, Admin en/ar `3573cc2c8d5357f25bea71982311c6c5e8edf6e1`, Admin literal dictionary `971e0d2eb15a35d9d4ea3f28b8a788b35d4e6308`, App en `1d970b9a32ac86c98dd6594c0e8037cbda8c9857`, App ar `f9c47cb909c9f2ef52bbb9240b310370375533f9`.
- Per-platform base catalog counts remain: Web 4,817 en / 4,818 ar (**0** English keys missing Arabic, **1** Arabic-only extra, **6** equal-value labels); Admin 5,076 / 5,068 (**8** Arabic omissions, **0** Arabic-only extras, **249** equal-value Arabic content values); App 4,721 / 4,722 (**0** English keys missing Arabic, **1** Arabic-only extra, **6** equal-value labels).
- Admin's eight missing Arabic values are exactly: `common.heartsRatio` (English `{n} / 5`), `school.lesson.dqdc.summary` (`dcsa`), `school.lesson.dqdc.title` (`cdas`), `school.unit.cacd.title` (`ca`), `footer.eryduDotCom` (`Erydu.com`), `lang.switch` (`العربية`), `admin.auto.openai_gpt` (`OpenAI (GPT)`), and `admin.nav.v2.recaptcha` (`reCAPTCHA`). Web and App have no English base keys missing Arabic values.
- Web and App each have one Arabic-only extra key, absent from their English maps: `auto.n_failed_to_send_try_again （发送失败，请重试）\\n(Failed to send — try again.)`; its Arabic value is `فشل الإرسال — حاول مجدداً.`. The key itself contains Chinese and English text; no key rename was attempted.
- Cross-platform union remains 5,172 keys in each language. English exclusive counts: Web-only 96, Admin-only 355, App-only 0. Arabic exclusive counts: Web-only 96, Admin-only 354, App-only 0. The existing Web-only list was incomplete (90/96 keys) and the Admin-only list was incomplete (332/355 keys); this update replaces them with the exact current sets. The Arabic Admin-only list is recorded separately because it excludes `admin.nav.v2.recaptcha` (354 vs. 355 English Admin-only keys).
- Equal-value classification: Web and App each have the same six values: `admin.auto.openai_gpt`, `admin.studio.xp`, `auto.xp`, `common.heartsRatio`, `footer.eryduDotCom`, `game.matchMadness`. They are XP, a format token, domain/brand/product labels, not ordinary untranslated sentences. Admin has 249 identical en/ar values and all contain Arabic script (school lesson/unit content, including Latin scientific notation); no ordinary English UI sentence was identified among present Arabic values. Web/App each have ten Arabic values without Arabic script: the six labels above, the three placeholder-like values `casd`, `acdas`, `cdc`, and the intentional `lang.switch` target-language endonym `English`. The three placeholders need curriculum-owner clarification, not automatic translation. Admin's separate 5996-entry literal dictionary has 5 non-Arabic values, all brand/product labels: `Apple → Apple`, `GitHub → GitHub`, `Google → Google`, `Pro → Pro`, `pro → Pro`.
- No empty or raw-key values were found in the three Arabic base catalogs. The static base catalogs contain only `en` and `ar`; no static `fa`, `ku`, `ur`, or `he` catalogs were present in the three repository trees. Additional server-provided languages and live translation rows were not inspected.
- Re-read current runtime sources; their SHAs match the prior audit: Web LocaleContext `80899eb4212304301ec94ae469f51677dbabaea5`, Web fallback `717643c0c48b35db291e8402605996152c4c5549`, Web extra fallback `0b8c1634b045b47a285b8e311f7655c93bfd62db`, Web Arabic UI `1524cb739e314201e2508be542107700e0ce5bdb`, Web language list `9dc557e27b1cde650db68c90ad74a6036dcb246e`, Admin LocaleContext `65b0780194fdbed2ebae11c2a280d97a48a8b1f2`, Admin literal translator `f2008a41bc3aaae037b422a7cf2b6d731611f9eb`, App LocaleProvider `6682ae2bbbe52cc408645954fa1a7acdb267faed`, App fallback strings `5cd09da5e2bb76112247b80c9a18dff6a81f69a9`, App Language model `31ed379bd77a6cfbaac633fedacf64d7e8c6d756`, API translate service `5d8a73a941daf5a973fb8fe5f977ea7cf160cacd`, API seed migrations `84b3b34e5790b119ebdb717c6838f849f31629b0` and `a79ae9a4b5b3faf69e67eb8016e7ff2b3d4cee4a`.
- Checks actually run: JSON parsing; recursive flattening; exact per-platform missing/extra/equal-value sets; per-language cross-platform unions/exclusive sets; comparison of the documented 96/355 key lists against current source catalogs; Arabic-script, empty-value and raw-key checks; six catalog/dictionary SHA checks; runtime-source fetches and SHA comparisons; freeze-label and PR discussion/review/thread searches.
- Not run: npm, Flutter, builds, tests, new CI, browser/device rendering, runtime RTL/fallback checks, live API/database access, migrations, deployments, merges, approvals, or main-branch pushes. The API root `STATUS.md` is absent (404); no status file was created because it is outside the allowed API file list. No client files were changed.
- Owner must review PR #275 and decide how to reconcile its 4-commit behind-main state; triage #351–#353; obtain curriculum-owner clarification for the three placeholder-like values; and decide the state of the separate draft PR #308.
