-- Hearts regeneration clock.
--
-- Until now hearts lived only in the browser's localStorage, so the
-- admin's "refill interval / refill amount" settings had nothing on the
-- server to act on. This column stamps the moment hearts last changed;
-- the API lazily grants `hearts_refill_amount` hearts for every
-- `hearts_refill_minutes` elapsed since then, capped at `hearts_max`.
ALTER TABLE learning_progress
  ADD COLUMN hearts_updated_at TIMESTAMP NULL DEFAULT NULL AFTER hearts;
