# Phase 3: Web (daybook-web, origin/main)

Method: static checks, then a Playwright sweep of 8 main routes at 360px and 1280px, run against the web build on a local copy of the API (local MariaDB). Budget rules apply: no Lighthouse runs and no screenshots of passing screens.

## Results
| Check | Result |
|---|---|
| Build | passes. Entry bundle 464 KB (135 KB gzip); routes are lazy-loaded (62 lazy imports); largest route chunk Lesson 37 KB gzip |
| JS crashes (pageerror) on /login, /, /learn, /chat, /profile, /settings, /profile/security, an unknown URL | **0** at both widths |
| Console errors | only from (a) production-only tables missing locally (translations, courses, notifications → 500) and (b) external hosts this environment blocks (ENV LIMIT). No app-code errors seen |
| API 500s handled | pages still render with empty/fallback states |
| Horizontal overflow | **/learn at 360px: 59px** (P3-1, fixed). All other routes 0 at both widths |
| RTL | `dir=rtl` is applied; no RTL-specific breakage seen on the swept routes |
| Error boundary | `components/ErrorBoundary.jsx` wraps the app (main.jsx) |
| API base URL | `VITE_API_URL`, falling back to `https://realtime.erydu.com/api` |
| Learning flows (course → lesson → review → Hear it), dark mode, Lighthouse | **not deeply tested.** Lessons need the production content tables (#9); rerun after the schema export |

## Findings
| ID | file:line | problem | sev | fix | status |
|---|---|---|---|---|---|
| P3-1 | src/pages/learning/Courses.jsx:95 | /learn toolbar is wider than a 360px phone, so the page scrolls sideways and buttons end up off-screen | 🟠 | icon-only below sm | PR daybook-web#3 (Closes #2) |
| P3-2 | src/App.jsx:222 | Unknown URLs redirect to / silently (no 404 page) | 🟡 | 404 page | not fixed |
| P3-3 | index.html:5 | `maximum-scale=1, user-scalable=no` blocks pinch zoom (accessibility) | 🟡 | remove both | not fixed |
| P3-4 | index.html, public/ | No meta description / OG tags, no robots.txt or sitemap | 🟡 | add if the app has public pages to index | not fixed |
| P3-5 | i18n | A missing translation shows the raw key (e.g. `auto.change_language`) | 🟡 | fall back to English text | not fixed |
| P3-6 | src (5 places) | Token kept in localStorage (readable by any XSS) | 🟡 | acceptable with no XSS sinks (0 `dangerouslySetInnerHTML` found); an httpOnly cookie would need API changes | not fixed |
