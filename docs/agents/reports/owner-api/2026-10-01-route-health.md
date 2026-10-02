# API Route Health Report — 2026-10-02

Scope: read-only inspection of `routes/index.js`, repository tree on `main`, and the existing Jest test filenames under `__tests__/`. Client repositories were intentionally not opened.

## Summary

- Mounted route modules inspected: 63 `router.use(...)` registrations plus the direct `/health` handler.
- The repository has focused tests for auth/admin gates, uploads, chat, clips, SRS, account deletion, agent office, adventure finish, and several services.
- Many mounted routers do not have an obvious route-level test file by filename. This is a coverage signal only; it is not proof that a route is untested.
- Input validation and middleware correctness were not runtime-tested. The route files need direct inspection in follow-up tasks before changing behavior.

## Ten riskiest mounted areas first

| Rank | Mounted area | Why it is risky | Test signal | Likely owner |
|---:|---|---|---|---|
| 1 | `/payments` | Money/payment boundary; requires strict auth, idempotency, and error-shape review | No obvious payment route test filename | agent:f09-marketplace-payments |
| 2 | `/marketplace` | Entitlements and paid content can expose access-control or duplicate-charge paths | `entitlementService.test.js` exists, but no route-level marketplace test seen | agent:f09-marketplace-payments |
| 3 | `/admin/upload` | File handling and admin boundary; upload allow-list and size checks are security-sensitive | `uploads.test.js` exists | agent:f15-admin-ops |
| 4 | `/admin/agent-office` and `/internal/agent-office` | Control-plane endpoints; must remain admin-only/internal-only and avoid unsafe task control | Multiple agent-office tests exist | agent:f15-admin-ops |
| 5 | `/admin/marketplace` | Admin approval, settings, and earnings paths are high-impact | No obvious admin marketplace route test filename | agent:f09-marketplace-payments |
| 6 | `/admin/learning` | Content mutation and AI-assisted/admin tools require role and input checks | No single route-level test filename covers all mounted subrouters | agent:f03-content-studio |
| 7 | `/admin/curriculum/*` | School content and workflow mutations can create broad data changes | No obvious route-level curriculum test filename | school-curriculum-architect |
| 8 | `/admin/notifications` and `/admin/email` | Notification/email side effects and template inputs need validation and privilege review | No obvious route-level notification admin test filename | agent:f11-notifications |
| 9 | `/chat` and `/admin/chat` | Privacy, visibility, and message authorization are sensitive | `chatList.test.js` exists | agent:f10-chat-social |
| 10 | `/users`, `/user`, `/auth`, `/2fa`, `/admin/2fa` | Auth model must preserve DB-backed roles, pending-2FA semantics, and token revocation | `authGuard.test.js`, `twoFactorRoutes.test.js`, `adminGate.test.js` exist | agent:f01-accounts-security |

## Mounted router inventory

The following mounts were read directly from `routes/index.js`:

- `/health` direct handler
- `/rewards`
- `/widgets`, `/submissions`, `/installs`, `/points`
- `/users`, `/user`, `/auth`
- `/settings`, `/tasks`, `/wins`, `/media`
- `/learning/gem-store`, `/learning/review`, `/clips`, `/learning`, `/home-summary`
- `/admin/clips`, `/admin/clips/pipeline`, `/admin/learning/questions`, `/admin/learning/vocabulary`, `/admin/learning/stories`, `/admin/learning`
- `/admin/insights`
- `/gamification`, `/admin/gamification`, `/admin/game-settings`, `/admin/gamification-config`
- `/admin/notifications`, `/admin/email`, `/admin/integrations`
- `/auth`, `/auth/sms`, `/2fa`, `/notifications`, `/users`
- `/i18n`, `/admin/i18n`, `/social`
- `/admin/2fa`
- `/admin/ai`, `/admin/upload`, `/admin/dashboard`
- `/payments`, `/marketplace`, `/admin/marketplace`
- `/practice`, `/chat`, `/admin/chat`
- `/adventure`, `/admin/adventure`
- `/admin/curriculum`, `/admin/curriculum/skills`, `/admin/curriculum/items`, `/admin/curriculum/assessments`, `/admin/curriculum/workflow`, `/admin/schools`, `/teacher`, `/school`
- `/admin/radio`, `/admin/roleplay`, `/admin/guidebooks`, `/admin/legal`, `/admin/ai`
- `/internal/agent-office`, `/admin/agent-office`, `/admin`
- `/` mounts for practice, match-madness, radio, and side-quest compatibility routes
- `/admin/assignments`

## Follow-up method

For each top-risk area, inspect the route module and its middleware chain, then add focused tests for:
1. unauthenticated access;
2. wrong-role access;
3. malformed or missing input;
4. database/service error mapping;
5. happy path and idempotency where relevant.

## Verification limits

- `npm test`: not run.
- `node --check`: not run.
- Live API/database/server: not run.
- Client repositories: not opened by instruction.
