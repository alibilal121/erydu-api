-- Payment methods the owner configures in the admin panel (Iraqi wallets, banks, WhatsApp, cash agents)
-- and the manual payments learners submit for review. Safe to run twice.
CREATE TABLE IF NOT EXISTS payment_methods (
  code VARCHAR(40) NOT NULL,
  kind ENUM('wallet','bank','whatsapp','cash','other') NOT NULL DEFAULT 'wallet',
  name_en VARCHAR(120) NOT NULL,
  name_ar VARCHAR(120) NULL,
  account_number VARCHAR(120) NULL,
  account_name VARCHAR(160) NULL,
  whatsapp_number VARCHAR(32) NULL,
  instructions_en TEXT NULL,
  instructions_ar TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS manual_payments (
  id VARCHAR(40) NOT NULL,
  user_id INT NOT NULL,
  kind ENUM('order','subscription') NOT NULL,
  order_id VARCHAR(50) NULL,
  plan_code VARCHAR(40) NULL,
  method_code VARCHAR(40) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'IQD',
  reference VARCHAR(160) NULL,
  note VARCHAR(500) NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  admin_note VARCHAR(500) NULL,
  reviewed_by INT NULL,
  reviewed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_manual_user (user_id, status),
  KEY idx_manual_status (status, created_at),
  KEY idx_manual_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
