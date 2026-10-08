-- One row per Stripe webhook event we have seen, so a repeated delivery is skipped. Safe to run twice.
CREATE TABLE IF NOT EXISTS payment_events (
  event_id VARCHAR(100) NOT NULL,
  type VARCHAR(100) NOT NULL,
  status ENUM('processing','done','rejected','failed') NOT NULL DEFAULT 'processing',
  detail VARCHAR(500) NULL,
  received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (event_id),
  KEY idx_payment_events_type (type, received_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
