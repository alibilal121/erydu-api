-- Token revocation (services/tokenGuard.js).
-- Access tokens whose `iat` is earlier than this Unix time are rejected.
-- Bumped on password reset and POST /users/me/logout-all.
-- 0 = no revocation yet. Safe to run on a live DB (adds one column with a default).
ALTER TABLE users
  ADD COLUMN tokens_valid_after INT UNSIGNED NOT NULL DEFAULT 0;
