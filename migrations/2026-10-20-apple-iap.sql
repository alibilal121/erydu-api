-- Apple in-app purchase: settings, product mapping, transactions. Safe to run twice.
CREATE TABLE IF NOT EXISTS apple_iap_settings (
  id TINYINT NOT NULL DEFAULT 1,
  is_enabled TINYINT(1) NOT NULL DEFAULT 0,
  bundle_id VARCHAR(150) NULL,
  app_apple_id BIGINT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apple_products (
  product_id VARCHAR(150) NOT NULL,
  plan_code VARCHAR(40) NOT NULL,
  PRIMARY KEY (product_id),
  KEY idx_apple_products_plan (plan_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apple_transactions (
  original_transaction_id VARCHAR(64) NOT NULL,
  user_id INT NOT NULL,
  product_id VARCHAR(150) NOT NULL,
  plan_code VARCHAR(40) NULL,
  environment VARCHAR(20) NULL,
  status ENUM('active','expired','revoked') NOT NULL DEFAULT 'active',
  expires_at DATETIME NULL,
  last_event_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (original_transaction_id),
  KEY idx_apple_tx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO apple_iap_settings (id, is_enabled) VALUES (1, 0);
