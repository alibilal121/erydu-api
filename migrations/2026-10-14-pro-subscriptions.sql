-- Pro plans, Pro memberships and the free-tier daily lesson counter. Safe to run twice.
CREATE TABLE IF NOT EXISTS subscription_plans (
  code VARCHAR(40) NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  name_ar VARCHAR(120) NULL,
  description_en VARCHAR(500) NULL,
  description_ar VARCHAR(500) NULL,
  billing_interval ENUM('month','year') NOT NULL DEFAULT 'month',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  stripe_price_id VARCHAR(100) NULL,
  features JSON NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  plan_code VARCHAR(40) NULL,
  status ENUM('active','trialing','past_due','canceled','unpaid','incomplete','expired') NOT NULL DEFAULT 'incomplete',
  source ENUM('stripe','manual','apple','google') NOT NULL DEFAULT 'stripe',
  stripe_customer_id VARCHAR(100) NULL,
  stripe_subscription_id VARCHAR(100) NULL,
  current_period_end DATETIME NULL,
  cancel_at_period_end TINYINT(1) NOT NULL DEFAULT 0,
  last_event_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_subscriptions_user (user_id),
  UNIQUE KEY uq_user_subscriptions_stripe_sub (stripe_subscription_id),
  KEY idx_user_subscriptions_customer (stripe_customer_id),
  KEY idx_user_subscriptions_status (status, current_period_end)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per lesson a free learner opened on a given (learner-local) day.
CREATE TABLE IF NOT EXISTS lesson_daily_unlocks (
  user_id INT NOT NULL,
  day DATE NOT NULL,
  lesson_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, day, lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
