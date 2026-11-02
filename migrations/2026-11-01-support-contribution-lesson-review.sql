-- EXTENSION of existing support_contributions, not another student inbox.
-- All authored text remains in support_contributions.
CREATE TABLE IF NOT EXISTS support_contribution_lesson_reviews (
 contribution_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
 user_id INT NOT NULL,
 lesson_kind ENUM('school','language') NOT NULL,
 lesson_id VARCHAR(120) NOT NULL,
 submission_day DATE NOT NULL,
 status ENUM('pending','scoring','approved','declined','manual') NOT NULL DEFAULT 'pending',
 score TINYINT UNSIGNED NULL,
 rubric_json TEXT NULL,
 review_reason VARCHAR(600) NULL,
 credit_day DATE NULL,
 reviewed_at DATETIME NULL,
 task_candidate TINYINT(1) NOT NULL DEFAULT 0,
 task_outline VARCHAR(500) NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_lesson_review_once(user_id,lesson_kind,lesson_id),
 KEY idx_lesson_review_queue(status,created_at),
 KEY idx_lesson_review_credit(user_id,credit_day,status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
