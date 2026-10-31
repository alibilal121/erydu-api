-- Erydu Pro: one yearly payment (no auto-renew), paid by Iraqi methods. Safe to run twice;
-- it never overwrites a plan the owner already edited (change the price in admin → Pro plans).
INSERT INTO subscription_plans
  (code, name_en, name_ar, description_en, description_ar, billing_interval, price, currency, features, sort_order, is_active)
SELECT 'pro-year', 'Erydu Pro (1 year)', 'إريدو برو (سنة)',
       'One payment for a full year. No automatic renewal.', 'دفعة واحدة لسنة كاملة. بدون تجديد تلقائي.',
       'year', 20, 'IQD', JSON_ARRAY('Unlimited lessons every day', 'No hearts lost', 'Priority support'), 1, 1
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM subscription_plans WHERE code = 'pro-year');
