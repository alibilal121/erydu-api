-- Pro premium books are a revocable library entitlement, NOT a permanent
-- marketplace purchase. Access is always checked against user_subscriptions.
CREATE TABLE IF NOT EXISTS marketplace_pro_library (
  user_id INT NOT NULL,
  book_id VARCHAR(36) NOT NULL,
  added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  hidden_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (user_id, book_id),
  KEY idx_pro_library_book (book_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
