-- =====================================================================
--  RECONSTRUCTED FROM CODE -- NOT FROM PRODUCTION
--  Audit phase 1 (P1B), 2026-09-26, source tree origin/main @ fd5d59f
--
--  The repo's migrations do not create these objects, yet the
--  register / login / 2FA / profile code paths read and write them.
--  Column names and types below are inferred ONLY from the SQL in:
--    routes/userRoutes.js, controllers/userController.js,
--    services/userService.js, models/User.js, middleware/contentRole.js,
--    middleware/recaptcha.js, services/recaptchaService.js,
--    services/user2faService.js, routes/admin/marketplaceAdminRoutes.js
--  Types, lengths, defaults and keys are guesses. The real production
--  definitions may differ. Use only for local dynamic tests of auth.
--
--  Apply AFTER the repo migrations (001_initial_schema_fixed.sql with its
--  USE line removed, 002..008, 2026-09-14-feature-access.sql, ...).
--  Target: MariaDB 10.11 (uses ADD COLUMN IF NOT EXISTS).
-- =====================================================================

-- users: columns the code selects/updates that 001 does not create.
-- role: code assigns 'teacher' (services/adminService.js:47,
-- routes/admin/marketplaceAdminRoutes.js:447) but 001 has
-- ENUM('user','admin','developer'), so the enum is widened here.
ALTER TABLE users
  MODIFY role ENUM('user','admin','developer','teacher') DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS avatar                VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS cover_url             VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS phone                 VARCHAR(32)  NULL,
  ADD COLUMN IF NOT EXISTS phone_verified        TINYINT(1)   NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS content_role          VARCHAR(20)  NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS deletion_requested_at DATETIME     NULL,
  ADD COLUMN IF NOT EXISTS deletion_scheduled_at DATETIME     NULL,
  ADD COLUMN IF NOT EXISTS last_seen             DATETIME     NULL,
  ADD COLUMN IF NOT EXISTS suspended_at          DATETIME     NULL,
  ADD COLUMN IF NOT EXISTS suspended_reason      VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS google_id             VARCHAR(64)  NULL,
  ADD COLUMN IF NOT EXISTS apple_id              VARCHAR(64)  NULL;

-- recaptcha_settings: read by middleware/recaptcha.js on /register and /login
-- (single row id = 1). The middleware fails open when the table is missing,
-- so this only makes the path deterministic. enabled = 0 disables captcha.
CREATE TABLE IF NOT EXISTS recaptcha_settings (
  id               INT          NOT NULL PRIMARY KEY,
  enabled          TINYINT(1)   NOT NULL DEFAULT 0,
  site_key         VARCHAR(255) NULL,
  secret_key       VARCHAR(255) NULL,
  min_score        DECIMAL(3,2) NOT NULL DEFAULT 0.50,
  protect_register TINYINT(1)   NOT NULL DEFAULT 1,
  protect_login    TINYINT(1)   NOT NULL DEFAULT 1,
  updated_by       INT          NULL,
  updated_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO recaptcha_settings (id, enabled) VALUES (1, 0);

-- user_2fa: login calls User2FA.status(user.id), and without this table
-- every login returns HTTP 500 (controllers/userController.js login).
-- ON DUPLICATE KEY UPDATE in services/user2faService.js:46 requires a
-- unique key on user_id.
CREATE TABLE IF NOT EXISTS user_2fa (
  user_id      INT          NOT NULL PRIMARY KEY,
  secret       VARCHAR(64)  NOT NULL,
  enabled      TINYINT(1)   NOT NULL DEFAULT 0,
  backup_codes TEXT         NULL,
  last_used    DATETIME     NULL,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_2fa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_2fa: read by middleware/admin.js for every /api/admin request.
-- The middleware catches the error and allows the request, so the table is
-- optional. It is included so admin-path tests are deterministic.
CREATE TABLE IF NOT EXISTS admin_2fa (
  user_id      INT         NOT NULL PRIMARY KEY,
  secret       VARCHAR(64) NOT NULL,
  enabled      TINYINT(1)  NOT NULL DEFAULT 0,
  backup_codes TEXT        NULL,
  last_used    DATETIME    NULL,
  created_at   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_2fa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
