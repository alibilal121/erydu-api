-- Authentication versions, single-use login challenges and replay protection. Safe to rerun.
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='auth_version')>0, 'SELECT 1', 'ALTER TABLE users ADD COLUMN auth_version INT UNSIGNED NOT NULL DEFAULT 0');
PREPARE auth_stmt FROM @ddl; EXECUTE auth_stmt; DEALLOCATE PREPARE auth_stmt;
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='auth_qr_challenges' AND COLUMN_NAME='approver_version')>0, 'SELECT 1', 'ALTER TABLE auth_qr_challenges ADD COLUMN approver_version INT UNSIGNED NOT NULL DEFAULT 0');
PREPARE auth_stmt FROM @ddl; EXECUTE auth_stmt; DEALLOCATE PREPARE auth_stmt;
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='auth_web_sessions' AND COLUMN_NAME='kind')>0, 'SELECT 1', 'ALTER TABLE auth_web_sessions ADD COLUMN kind ENUM(''qr'',''browser'') NOT NULL DEFAULT ''qr''');
PREPARE auth_stmt FROM @ddl; EXECUTE auth_stmt; DEALLOCATE PREPARE auth_stmt;
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='admin_2fa' AND COLUMN_NAME='last_totp_step')>0, 'SELECT 1', 'ALTER TABLE admin_2fa ADD COLUMN last_totp_step BIGINT NULL');
PREPARE auth_stmt FROM @ddl; EXECUTE auth_stmt; DEALLOCATE PREPARE auth_stmt;
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user_2fa' AND COLUMN_NAME='last_totp_step')>0, 'SELECT 1', 'ALTER TABLE user_2fa ADD COLUMN last_totp_step BIGINT NULL');
PREPARE auth_stmt FROM @ddl; EXECUTE auth_stmt; DEALLOCATE PREPARE auth_stmt;
CREATE TABLE IF NOT EXISTS auth_login_challenges (id CHAR(64) CHARACTER SET ascii PRIMARY KEY,user_id INT NOT NULL,auth_version INT UNSIGNED NOT NULL,expires_at DATETIME(3) NOT NULL,consumed_at DATETIME(3) NULL,KEY(user_id),KEY(expires_at)) ENGINE=InnoDB;
