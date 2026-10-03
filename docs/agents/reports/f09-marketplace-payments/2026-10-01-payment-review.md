# F09 Marketplace & Payments — Payment Review

Date: 2026-10-01
Agent: f09-marketplace-payments
Scope: read-only review of checkout, Stripe webhook signature verification, replay/duplicate handling, free-vs-paid gating, refund handling, and marketplace fulfillment.

## Summary

| Check | Result | Evidence |
|---|---|---|
| Stripe webhook signature verification | OK | `routes/paymentRoutes.js:192-205` constructs the event with `stripe.webhooks.constructEvent(req.body, sig, config.stripe_webhook_secret)` and rejects invalid signatures. |
| Stripe Connect webhook signature verification | GAP | `routes/paymentRoutes.js:230-242` uses the same `config.stripe_webhook_secret` as the main Stripe webhook. A separate Connect webhook secret is not verified. |
| Replay / duplicate payment events | GAP | `routes/paymentRoutes.js:208-215` calls `markOrderPaid`; `services/paymentService.js:322-338` has an order-status guard, but no durable processed Stripe event-id ledger was verified. |
| Free vs paid course gating | PARTIAL / CONFIGURED | `services/entitlementService.js:14-23, 55-78` treats `is_free` or non-positive price as free, checks `course_access` for paid courses, and bypasses for admin/developer; enforcement is gated by `enforce_paid_courses`. |
| Refund handling | HIGH GAP | `services/paymentService.js:394-428` catches Stripe refund failures, logs a warning, then still marks the order refunded, inserts a refund record, and revokes course access. |
| Marketplace fulfillment after payment | GAP | `services/paymentService.js:334-353` triggers marketplace fulfillment from the fire-and-forget receipt-email helper; `services/marketplaceService.js:236-269` grants the purchase and inserts creator earnings. |

## Details

### 1. Stripe webhook signature

**OK.** The main webhook requires Stripe configuration and a webhook secret, reads the Stripe signature header, and calls Stripe's `constructEvent` with the raw request body and configured secret. Invalid signatures return HTTP 400 before payment handling.

Evidence: `routes/paymentRoutes.js:192-205`.

### 2. Stripe Connect webhook secret

**GAP.** The Connect webhook independently parses `account.updated`, but it reads and verifies against the same `config.stripe_webhook_secret` used by the main payment webhook.

Evidence: `routes/paymentRoutes.js:230-242`.

This matches the F9 feature catalog open item P1-27. It should be resolved as a security/configuration decision before implementation.

### 3. Replay / duplicate events

**GAP.** `markOrderPaid` returns early when the order is already `paid`, which reduces duplicate fulfillment for the exact same order. However, the webhook layer does not persist a Stripe event ID or otherwise establish durable event-level idempotency.

Evidence: `routes/paymentRoutes.js:208-215`; `services/paymentService.js:322-338`.

A durable event-idempotency mechanism should be designed before relying on the order-status check as the sole replay control.

### 4. Free vs paid course gating

**PARTIAL / CONFIGURED.** The entitlement service defines a course as free when `is_free` is true or the price is not positive. Paid courses require a `course_access` row unless the user is an admin/developer. The middleware is bypassed entirely when `enforce_paid_courses` is not enabled.

Evidence: `services/entitlementService.js:14-23, 55-78`.

This is consistent with the documented feature behavior, but the enforcement setting means production protection depends on the setting being enabled after review.

### 5. Refund handling

**HIGH GAP.** When Stripe refund creation fails, the exception is caught and only logged. Execution then continues to set the order status to `refunded`, insert a refund record, and delete non-admin course access.

Evidence: `services/paymentService.js:394-428`.

This can make the database claim a successful refund when Stripe did not actually create one. Per F09 rules, this is an owner/product decision point and should not be implemented by the agent without explicit approval.

### 6. Marketplace fulfillment boundary

**GAP.** `markOrderPaid` starts `_sendReceiptEmail` asynchronously. The marketplace `onOrderPaid` hook runs inside that helper after the email work. The hook grants the marketplace purchase and creates creator earnings.

Evidence: `services/paymentService.js:334-353`; `services/marketplaceService.js:236-269`.

This makes fulfillment dependent on an asynchronous secondary helper rather than an explicit, durable payment-finalization step.

## Conclusion

The payment flow has working main-webhook signature verification and a basic paid-order guard, but it has three material gaps: separate Connect webhook secret handling, durable Stripe event idempotency, and refund-state correctness after Stripe failures. The refund-state issue is HIGH and requires an owner decision before implementation. Marketplace fulfillment also deserves a dedicated idempotent finalization boundary.

Checks: source inspection only. npm/Jest, node --check, builds, Flutter, Stripe TEST-mode calls, and CI results were not run/verified.