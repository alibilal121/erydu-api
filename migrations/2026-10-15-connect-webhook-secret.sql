-- Stripe gives each webhook endpoint its own signing secret: the seller-payout (Connect) endpoint gets its own. Safe to run twice.
ALTER TABLE payment_settings ADD COLUMN IF NOT EXISTS stripe_connect_webhook_secret TEXT NULL;
