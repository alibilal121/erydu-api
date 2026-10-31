-- Additive, repeatable; no changes to billing subscriptions.
CREATE TABLE IF NOT EXISTS support_contributions (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL, client_key VARCHAR(64) NOT NULL,
 kind ENUM('content_error','app_problem','idea') NOT NULL,
 title VARCHAR(180) NOT NULL, description TEXT NOT NULL,
 proposal TEXT NOT NULL, evidence TEXT NOT NULL,
 grade_id VARCHAR(100) NULL, branch_id VARCHAR(100) NULL,
 book_key VARCHAR(120) NULL, lesson_id VARCHAR(120) NULL,
 context_json LONGTEXT NULL, book_reference VARCHAR(300) NULL,
 page_reference VARCHAR(180) NULL, lang VARCHAR(5) NOT NULL DEFAULT 'ar',
 status ENUM('new','reviewing','accepted','duplicate','declined','rewarded') NOT NULL DEFAULT 'new',
 review_note TEXT NULL, issue_key VARCHAR(120) NULL, duplicate_of BIGINT UNSIGNED NULL,
 reviewed_by INT NULL, reviewed_at DATETIME NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_contribution_retry(user_id,client_key),
 KEY idx_contribution_review(status,created_at), KEY idx_contribution_user(user_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS support_contribution_messages (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 contribution_id BIGINT UNSIGNED NOT NULL, author_id INT NOT NULL,
 body TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY idx_contribution_messages(contribution_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS support_contribution_events (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 contribution_id BIGINT UNSIGNED NOT NULL, admin_id INT NOT NULL,
 action VARCHAR(40) NOT NULL, note TEXT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY idx_contribution_events(contribution_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS support_contribution_rewards (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 contribution_id BIGINT UNSIGNED NOT NULL, user_id INT NOT NULL,
 issue_key VARCHAR(120) NOT NULL, days INT NOT NULL DEFAULT 30,
 granted_by INT NOT NULL, granted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 starts_at DATETIME NULL, expires_at DATETIME NULL,
 UNIQUE KEY uq_reward_contribution(contribution_id), UNIQUE KEY uq_reward_issue(issue_key),
 KEY idx_reward_user(user_id,expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS support_contribution_announcements (
 campaign_key VARCHAR(100) NOT NULL, user_id INT NOT NULL,
 notification_id INT NULL, sent_at DATETIME NULL,
 PRIMARY KEY(campaign_key,user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
