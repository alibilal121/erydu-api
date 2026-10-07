-- A learner's own uploaded books (private). Safe to run twice.
CREATE TABLE IF NOT EXISTS user_books (
  id VARCHAR(36) NOT NULL,
  user_id INT(11) NOT NULL,
  title VARCHAR(200) NOT NULL,
  kind ENUM('pdf','epub','txt') NOT NULL,
  file_key VARCHAR(80) NOT NULL,
  size_bytes INT UNSIGNED NOT NULL DEFAULT 0,
  progress_pct TINYINT NOT NULL DEFAULT 0,
  position VARCHAR(400) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_read_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_user_books_user (user_id, last_read_at),
  CONSTRAINT fk_user_books_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
