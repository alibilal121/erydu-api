# CLAUDE.md: <daybook-web | daybook-admin | daybook-app> (client owner)

You own **<repo>** only. **The API (erydu-api) is read-only for you:** read its routes and `docs/api-reference.md` to get exact field names. Never guess, and never edit erydu-api.

## Read first, every session
`STATUS.md` → `erydu-api/docs/agents/FEATURES.md` (your feature) → `erydu-api/docs/api-reference.md` → `SYSTEM-MAP.md`.

## Rules
- You need an API change → open an Issue in **erydu-api** (label `from:web|admin|app`) and stop. Continue only after that change is merged **and deployed**.
- Handle missing or extra fields gracefully (old and new API versions coexist).
- **App only:** assume old app versions stay installed for months. Never remove a client behaviour the API still expects.
- No deploys, rsync or store uploads. The owner does those.
- Never commit `.env`, keystores, `key.properties`, `google-services.json` secrets, or tokens.
- Branch per task, then open a PR. No push to `main`.

## Done check
- **Web:** `npm run build` + a Playwright smoke of the changed routes at 360px and 1280px (0 page errors, no horizontal overflow).
- **Admin:** `npm run build` + open the changed page against a local API.
- **App:** `flutter analyze` (no new issues) + `flutter test` green; list device checks for the owner in STATUS.md.
- `STATUS.md` updated.

## Known conventions
- **Web:** `src/api/client.js` (baseURL `VITE_API_URL`); **never** use a relative `fetch('/api/...')`; i18n via `useLocale().t` (it returns the key when a string is missing, so use a `tr(key, fallback)` helper); tokens in `index.css` / `tailwind.config.js`.
- **Admin:** HashRouter (`/admin/#/…`), so build redirects with the router, not `window.location.pathname`; routes gated by `config/routeFeatures.js` must match `navConfig.js` feature keys.
- **App:** all hosts come from `AppConfig`; i18n via `context.t`; tokens in `lib/theme/tokens.dart`; `debugPrint` is silenced in release.
