-- Email verification for NEW accounts. A user with no row here (every existing user) counts as verified.
-- Safe to run twice.
CREATE TABLE IF NOT EXISTS email_verifications (
  user_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  sent_at DATETIME NOT NULL,
  verified_at DATETIME NULL,
  PRIMARY KEY (user_id),
  KEY idx_email_verifications_token (token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
