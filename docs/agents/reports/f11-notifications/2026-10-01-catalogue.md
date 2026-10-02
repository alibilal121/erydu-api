# F11 notification catalogue — 2026-10-02

Report-only catalogue from the notification-owned API paths on `main`. No live notification, push, email, campaign or broadcast was triggered.

## In-app + push

| Trigger / path | Channel | Recipient | Translated? | User can turn it off? |
|---|---|---|---|---|
| `notificationService.notify()` with a `notification_templates` row | In-app + push by default (template may override channels) | One specified user | **Yes for Arabic/English** when the DB template has `title_ar/body_ar`; falls back to English | **Yes** by category via `notification_preferences.in_app_enabled` / `push_enabled` |
| Admin `POST /api/admin/notifications/test` | In-app + push | Calling admin only | **No** — caller-supplied override text | **Yes** through the normal `notify()` preference checks |
| Admin `POST /api/admin/notifications/broadcast` | In-app + push | Segment: all, active_streak, inactive, high_xp, or custom IDs | **No** — caller-supplied override text | **Yes** through `notify()` category `system` preferences |
| Admin `POST /api/admin/notifications/campaigns/:id/send` | In-app + push | Campaign segment: all, active_streak, inactive, high_xp, or custom IDs | **No** — campaign text is stored/sent as supplied | **Yes** through `notify()` category `system` preferences |
| Scheduler streak reminder | **Push only** | Users with active streaks, active push token, and no learning event today; max 500 per run | **No** — hard-coded English title/body | **No category-preference check**; scheduler calls `PushService.sendToUser()` directly |
| Scheduler re-engagement reminder | **Push only** | Users with active push token and no recent learning event; max 500 per run | **No** — hard-coded English title/body | **No category-preference check**; direct push |
| `PushService.sendToSegment()` / `broadcast()` | Push | Segment: all, active_streak, inactive, high_xp, custom | **No** — caller supplies notification text | **No preference check in PushService** |
| Push registration | Not a notification | Authenticated user/device | N/A | User can unregister a supplied token |
| Push invalid/stale cleanup | Not a notification | Token records only | N/A | N/A |

### Notification inbox controls

The authenticated user inbox is mounted at `/api/notifications` and supports:
- list with pagination;
- unread count;
- mark one read;
- mark all read;
- delete/dismiss one notification.

## Email

The owned mail service defines these sendable email types:

| Email type | Recipient | User can turn it off? | Default translated? |
|---|---|---|---|
| `welcome` | New user email | Yes — `welcomeEnabled` | **No; English default** |
| `password_reset` | User requesting reset | Yes — `passwordResetEnabled` | **No; English default** |
| `password_changed` | User whose password changed | Yes — `passwordChangedEnabled` | **No; English default** |
| `streak_reminder` | User receiving streak reminder | Yes — `streakReminderEnabled` | **No; English default** |
| `purchase_receipt` | Purchaser | Only global email `enabled` is checked in the service | Template is DB-backed; not verified as Arabic/English |
| `marketplace_book_approved` | Book owner | Only global email `enabled` is checked | Template is DB-backed; not verified as Arabic/English |
| `marketplace_book_rejected` | Book owner | Only global email `enabled` is checked | Template is DB-backed; not verified as Arabic/English |
| `marketplace_new_review` | Book owner | Only global email `enabled` is checked | Template is DB-backed; not verified as Arabic/English |
| `marketplace_refund` | Recipient of refund | Only global email `enabled` is checked | Template is DB-backed; not verified as Arabic/English |
| `marketplace_purchase_receipt` | Marketplace purchaser | Only global email `enabled` is checked | Template is DB-backed; not verified as Arabic/English |
| `marketplace_new_sale` | Marketplace seller | Only global email `enabled` is checked | Template is DB-backed; not verified as Arabic/English |
| `test` | Admin-supplied address or calling admin | Admin test control | English; intentionally operational, not learner-facing |

The default template source inspected on `main` seeds only five template types: `welcome`, `password_reset`, `password_changed`, `streak_reminder`, and `test`. The marketplace/purchase send methods request additional DB template types, but those defaults are not present in the inspected template source; whether those rows exist in the database was **not verified**.

## Hard-coded / non-translated learner-facing text found

1. Scheduler streak title: `🔥 Your {streak}-day streak!`
2. Scheduler streak body: `Don't break it — practice {username} today`
3. Scheduler re-engagement title: `👋 We miss you!`
4. Scheduler re-engagement body: `Come back and keep your progress going`
5. Default email subjects/bodies for the four learner-facing default email types are English-only.
6. Admin broadcast/campaign text is arbitrary caller-supplied text, so translation is not enforced by the API.

## Important weaknesses

- The scheduler bypasses `notificationService.notify()`, so its push-only reminders do not use the normal Arabic/English template resolution or per-category notification preferences.
- `PushService.sendToTokens()` returns per-token FCM failures, but the inspected code does not immediately deactivate invalid/unregistered FCM tokens; cleanup is age-based (90 days).
- `pushService.js` initializes Firebase by requiring the configured service-account path at module load. A missing configured file can crash API startup; this matches the known F11/P1-29 item.
- `notificationRoutes.js` contains a legacy admin POST that inserts an `admin_notifications` record and responds `Notification sent`, but the inspected route does not call `notify()` or `PushService`. This endpoint therefore records an administrative notification without dispatching it.
- Campaign creation stores `scheduled_at` and marks the row `scheduled`, but the inspected notification scheduler contains no campaign-dispatch path. A scheduled campaign may therefore remain unsent unless another component handles it; that component was not verified.
- Email delivery has global/type enable flags, but there is no generic per-user email preference check in `MailService.send()`.

## Verification boundary

Verified from the notification-owned route/service files and F11 documentation on `main`. Live DB state, live push tokens, Firebase configuration, actual DB template rows, external call sites outside the allowed notification scope, CI results, and production behavior were **not verified**.

## Checks

- `npm test`: not run.
- `node --check`: not run.
- Live server/database: not accessed.
- Notifications/push/email/campaign/broadcast: not triggered.
