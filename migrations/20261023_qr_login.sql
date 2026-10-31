CREATE TABLE IF NOT EXISTS auth_login_settings (
 id TINYINT UNSIGNED NOT NULL PRIMARY KEY, qr_enabled TINYINT(1) NOT NULL DEFAULT 0,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
INSERT IGNORE INTO auth_login_settings (id,qr_enabled) VALUES (1,0);
CREATE TABLE IF NOT EXISTS auth_qr_challenges (
 id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 browser_hash CHAR(64) CHARACTER SET ascii NOT NULL,
 scan_hash CHAR(64) CHARACTER SET ascii NOT NULL,
 confirmation_code CHAR(6) CHARACTER SET ascii NOT NULL,
 browser_name VARCHAR(180) NOT NULL, status VARCHAR(16) NOT NULL DEFAULT 'pending',
 user_id INT NULL, approver_iat BIGINT NULL,
 created_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
 approved_at DATETIME(3) NULL, consumed_at DATETIME(3) NULL,
 INDEX qr_expiry(expires_at), INDEX qr_user(user_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS auth_web_sessions (
 id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 user_id INT NOT NULL, browser_name VARCHAR(180) NOT NULL,
 created_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
 revoked_at DATETIME(3) NULL, INDEX web_sessions_user(user_id,revoked_at,expires_at)
) ENGINE=InnoDB;