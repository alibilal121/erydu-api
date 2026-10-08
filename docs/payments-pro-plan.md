# Payments, purchases and Pro account: audit and plan

**Date:** 2026-10-08. **Scope:** erydu-api, daybook-admin, daybook-web, daybook-app. **Status:** audit done from the code on `main`; nothing here was run against the live server or live database.
Related: `docs/ws1-economy-audit.md` (XP / rewards), `services/entitlementService.js`.

## 1. What exists today (verified in code)

| Area | What is there |
|---|---|
| Course purchase | `POST /api/payments/checkout` creates an `orders` row and a Stripe Checkout Session (`mode: payment`, card only). Free courses are granted at once. `course_access` holds the grant. |
| Book / bundle purchase | `PaymentService.createBookCheckout` / `createBundleCheckout`, coupons, Stripe Connect destination charges with a commission (default 20%). `creator_earnings` rows are written when an order is paid. |
| Webhooks | `/api/payments/webhook/stripe` handles only `checkout.session.completed`. `/webhook/connect` handles only `account.updated`. Both use the same stored secret. |
| Admin API | settings (keys stored in `payment_settings`), revenue, orders, mark-paid, refund, grant / revoke access, access list. Gate: `admin` middleware (admin and developer; payments are not a teacher area). |
| Admin panel | `pages/payments/*` (orders, access, settings, revenue) and `pages/marketplace/*` (coupons, bundles, earnings, refunds, creators). |
| Web app (erydu.com) | **No course checkout screen.** Only the gem Shop (virtual items bought with gems) and marketplace-book pages. |
| Flutter app | `PaymentProvider.startCheckout` opens the Stripe URL in the external browser. Purchases list screen, marketplace purchase screens, gem store. No store billing. |
| Gem store | In-app items paid with gems through `Economy.spendGems`; fixed catalogue in code. |
| Entitlement gate | `entitlementService` blocks unpaid paid-course content, but only when the game setting `enforce_paid_courses` is 1 (default 0, so it is off). |
| Pro / subscription | **Does not exist as a product.** The only trace is `roleplayRoutes.js` reading a table `user_subscription` that is not in the baseline schema, nothing writes it, and the error is swallowed, so `hasSubscription` is always false. |

## 2. Problems found (ranked)

**High: money and access correctness**
1. `markOrderPaid` is not atomic. It reads the status, then updates. Two webhook deliveries at the same moment can both pass the check, so a book order can write two `creator_earnings` rows and send two receipts.
2. No webhook de-duplication by Stripe event id and no handling of event order.
3. The webhook never checks `payment_status === 'paid'`, nor that the amount and currency Stripe collected match the order. Delayed payment methods would be marked paid too early.
4. Refund hides failure: if the Stripe refund call fails, the code only logs a warning and still marks the order `refunded` and removes access. Money and database can disagree.
5. Refunds started in the Stripe dashboard, and disputes (chargebacks), are never seen: no `charge.refunded` or `charge.dispute.*` handling.
6. A refunded book / bundle order does not take the book back from the buyer or reverse the creator's earning (`refundOrder` only deletes `course_access`; I found no book refund logic in `marketplaceService.js` or `marketplaceRoutes.js`).
7. Abandoned checkouts stay `pending` for ever (`checkout.session.expired` is not handled).

**Medium**
8. Paid-course protection is switched off (`enforce_paid_courses = 0`). Anyone who knows a lesson id can read paid content. It is off on purpose until affected users are reviewed (see the WS1 audit).
9. Stripe secret key and webhook secret are stored in plain text in `payment_settings`, and `PUT /admin/settings` returns the webhook secret in clear text in its response.
10. The Connect webhook reuses the normal webhook secret; Stripe gives each endpoint its own.
11. Order ids use `Date.now()` plus a small random number; admin list `limit` is not capped.
12. No automated tests for checkout, webhooks or refunds (only `entitlementService.test.js`).

**Product gaps**
13. No Pro / subscription, no plans, no customer billing portal, no failed-payment handling.
14. Web has no course checkout, no purchase history page, no "restore access".
15. The mobile app sends users to an external web checkout for digital content. Apple and Google restrict this (section 3).
16. Admin has no view of subscribers, MRR, failed payments, disputes or a refund audit trail.

## 3. Best practice used (sources)

- Stripe webhooks: verify the signature on the raw body, answer 2xx quickly, store processed event ids and skip repeats, do not assume event order, make handlers idempotent at the business level ([Stripe integration guide](https://stripe.dev/blog/building-solid-stripe-integrations-developers-guide-success), [Hookdeck guide](https://hookdeck.com/webhooks/platforms/guide-to-stripe-webhooks-features-and-best-practices), [production notes](https://alexcloudstar.com/blog/stripe-webhooks-production-2026/)).
- Subscriptions: keep `current_period_end` and status in the database, updated only from webhooks; show a warning while `past_due`; revoke only on `canceled` / `unpaid`; allow a retry window before cancelling ([subscription patterns](https://playbooks.com/skills/phrazzld/claude-config/subscription-patterns)).
- Access: check "does this user have feature X" (an entitlement), never the plan name, so prices and plans can change without code changes ([Stripe Entitlements](https://docs.stripe.com/billing/entitlements)).
- Self-service billing: Stripe's hosted customer portal for cancel / change card / invoices.
- Store rules (verify with a lawyer before launch): Google Play requires Play Billing for subscriptions bought in an Android app unless a programme applies; Apple allows external checkout links in the US storefront since the 2025 ruling but with conditions and fees, and elsewhere in-app purchase is the rule ([RevenueCat summary](https://www.revenuecat.com/blog/engineering/app-to-web-purchase-guidelines/), [compliance guide](https://blog.funnelfox.com/subscription-app-compliance-2026/)). These sources are secondary; the authoritative texts are Apple App Review Guidelines 3.1.1 / 3.1.3 and the Google Play Payments policy.

## 4. Target design (one system)

**One entitlement answer for every client.** A new service `entitlements.forUser(userId)` returns `{ plan, status, features[], period_end, source }`. Courses (`course_access`), marketplace purchases and Pro all feed it. Web, admin and Flutter read the same endpoint `GET /api/me/entitlements`; roleplay's subscription check moves onto it.

**Data** (new dated migrations, safe to run twice):
- `payment_events(event_id PK, type, status, received_at, processed_at, error)`: webhook de-duplication and audit.
- `subscription_plans(id, code, name_en, name_ar, interval, price, currency, stripe_price_id, features JSON, is_active)`.
- `user_subscriptions(id, user_id, plan_id, stripe_customer_id, stripe_subscription_id, status, current_period_end, cancel_at_period_end, source ENUM('stripe','apple','google','manual'), updated_at)`; the same table supplies `user_subscription` for roleplay.

**Flows:** Checkout `mode: subscription`; webhooks `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated|deleted`, `checkout.session.expired`, `charge.refunded`, `charge.dispute.created`; Stripe customer portal link; 7-day grace on `past_due`.

**Clients:** web gets a Pro page, a purchases page and a billing button; admin gets Plans, Subscribers, Failed payments and a refund audit; Flutter shows the same Pro page and uses the store billing decision in D-P3.

## 5. Phases

| Phase | Content | Needs owner decision? |
|---|---|---|
| **1. Safe hardening (API only)** | atomic `markOrderPaid`; `payment_events` de-duplication; check `payment_status` and amount / currency; handle `checkout.session.expired`, `async_payment_*`, `charge.refunded`; refund fails loudly when Stripe fails; tests. No behaviour change for normal payments. | No |
| **2. Refund and creator consistency** | refund of a book order removes the purchase and reverses the creator's earning; dispute handling; separate Connect webhook secret; mask secrets in responses. | No (design reviewed first) |
| **3. Pro account (API + admin)** | tables, plans admin, subscription checkout, portal, webhooks, `GET /me/entitlements`, roleplay moved onto it. Behind a setting, off by default. | Yes: D-P1, D-P2 |
| **4. Pro on web and Flutter** | Pro page, purchases page, billing button, locked-feature prompts. | Yes: D-P3 |
| **5. Turn on** | review users, switch `enforce_paid_courses`, test mode end to end, then live. | Yes: owner go |

## 6. Decisions only the owner can make

- **D-P1: What does Pro include?** Suggested list to pick from: unlimited hearts, roleplay conversations without the daily limit, offline lessons, advanced progress reports, double XP weekends, no ads, priority support.
- **D-P2: Prices and currencies** (monthly, yearly, optional lifetime; IQD / USD).
- **D-P3: Mobile payments:** (a) web checkout only, link from the app (check Apple / Google rules for each country), (b) store billing in the app (Apple / Google take 15-30%) plus Stripe on the web, (c) launch Pro on the web first and add the app later. Recommended: (c), then (b).
- **D-P4: Refund policy** (days, who may refund).

## 7. Rules for this work

Work only on branches; owner merges. Nothing touches the live server, live database or live Stripe keys without the owner's explicit go and a backup. Stripe test mode first.

## 8. Built so far (branch `claude/modest-sagan-loi480` in all four repos)

| Phase | Status |
|---|---|
| 1. Safe hardening (API) | built and tested |
| 3. Pro account: API and admin controller | built and tested (API); admin builds |
| 4. Pro on web and Flutter | web builds; Flutter written, **`flutter analyze` / `flutter test` not run** (no SDK in the build environment) |
| 2. Refund / creator consistency, separate Connect secret | not started |
| 5. Turn on | waits for the owner's go |

**Decisions taken as best practice (owner can override):**
- Free plan: **N new lessons per learner-day**, setting `free_daily_lessons`, default **0 = off**, so deploying changes nothing until the owner sets it (admin → Settings → Game settings). Suggested start: 1.
- A lesson opened today stays open all day (resume is never blocked). The day starts at midnight at `daily_reset_utc_offset` (default 3 = Baghdad). Reset time is shown to the learner.
- Exempt from the limit: Pro members, staff (admin, developer, teacher) and lessons of a course the learner bought.
- Limit is enforced on the server for opening a lesson, fetching or submitting its exercises, starting an attempt, completing it, and the legendary practice endpoints, so a modified client cannot skip it.
- Pro: monthly / yearly plans created by the owner in admin → Payments → Pro plans (hidden until switched on, price entered there, nothing hard-coded). Access follows Stripe webhooks only; cancel keeps Pro to the end of the paid period; failed renewal keeps Pro for `pro_grace_days` (default 3).
- Pro feature keys are free text on the plan (ideas listed in the admin form). Today the code enforces **unlimited daily lessons** and the **roleplay subscription rule**; other perks (hearts, offline, reports) need their own small changes before they are advertised.
- Mobile: the app opens Stripe in the browser (decision D-P3 option c: web first). Apple / Google billing is not built.

**Before going live (owner actions):** apply `migrations/2026-10-13-payment-events.sql` and `2026-10-14-pro-subscriptions.sql` after a database backup; in the Stripe dashboard add the events `customer.subscription.created|updated|deleted`, `checkout.session.expired`, `checkout.session.async_payment_succeeded|failed`, `charge.refunded` to the existing webhook; test in Stripe test mode; create the plans; then set `free_daily_lessons`.
