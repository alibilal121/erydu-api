# Phase 2: Flutter (daybook-app, origin/main)

Method: static checks plus targeted runs, under the budget rules (LAUNCH_PLAN.md). Flutter web can't start here (ENV LIMIT: gstatic/Firebase blocked), and there's no Android SDK or device, so screens were not run.

## Results
| Check | Result |
|---|---|
| `flutter test` | main: 32 pass / 8 skip / **7 fail** → with PRs #5 + #12: **36 pass / 11 skip / 0 fail** |
| `flutter analyze` | 6 issues (4 unused-code warnings, 2 infos), all 🟡, not fixed |
| Hardcoded localhost/http | none |
| Secrets / keystores / .bak files in the repo | none |
| iOS permission texts | camera, microphone, speech, photos: present |
| Account deletion / privacy link in the app | present (delete_account_modal, settings) |
| Release signing | fixed in PR #4 (Phase 0); verify with jarsigner (checklist) |
| Offline | connectivity_service plus lesson downloads exist; **not deeply tested** (needs a device) |
| First-run path, RTL, dark mode, 200% text, screen sizes | **not deeply tested** (no runnable target here), on the checklist |
| Hear it (feat/hear-it branch) | its widget and model tests passed in the feature work; video playback is ENV LIMIT (YouTube blocked) |

## Findings
| ID | file:line | problem | sev | fix | status |
|---|---|---|---|---|---|
| P2-1 | lib/providers/speaking_provider.dart:62 | Speaking submit sends the wrong field names, so every submission gets a 400 | 🟠 | send prompt_id/audio_url/duration_ms | PR #10 (Closes #8) |
| P2-2 | auth_provider.dart, 12 readers | JWT in plain SharedPreferences; Android allowBackup defaulted to true | 🟠 | allowBackup=false (done); secure storage (not done, needs a device) | PR #11 (Part of #9) |
| P2-3 | test/out_of_hearts_test.dart, test/lesson_header_test.dart | 4 broken tests (missing LocaleProvider; wrong icon finder) | 🟡 | fix the test setup | PR #12 |
| P2-4 | lib/ (271 calls) | debugPrint logs payloads and chat messages in release builds | 🟡 | no-op in release | PR #11 |
| P2-5 | AndroidManifest.xml | Legacy storage permissions had no maxSdkVersion; READ_MEDIA_VIDEO/AUDIO need a Play declaration | 🟡 | maxSdkVersion (done); declaration: checklist | PR #11 |
| P2-6 | lib/app.dart:45, chat_list_screen.dart:119 | analyze warnings (unused import/params) | 🟡 | — | not fixed |
