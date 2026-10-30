CREATE TABLE IF NOT EXISTS school_lesson_written_reviews (
 id CHAR(36) PRIMARY KEY, user_id VARCHAR(191) NOT NULL, lesson_id VARCHAR(191) NOT NULL, block_id VARCHAR(191) NOT NULL,
 answer_text MEDIUMTEXT NOT NULL, answer_hash CHAR(64) NOT NULL, question_text TEXT NOT NULL,
 reference_text MEDIUMTEXT NULL, status VARCHAR(24) NOT NULL DEFAULT 'pending',
 is_correct TINYINT NULL, feedback TEXT NULL, ai_json JSON NULL,
 reviewer_id VARCHAR(191) NULL, reviewed_at DATETIME NULL, version INT NOT NULL DEFAULT 1,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY answer_owner (user_id,lesson_id,block_id), KEY review_queue (status,updated_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS school_lesson_task_rewards (
 user_id VARCHAR(191) NOT NULL, lesson_id VARCHAR(191) NOT NULL, task_id VARCHAR(191) NOT NULL,
 xp_earned INT NOT NULL DEFAULT 0, gems_earned INT NOT NULL DEFAULT 0, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,lesson_id,task_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS school_lesson_review_audit (
 id CHAR(36) PRIMARY KEY, review_id CHAR(36) NOT NULL, reviewer_id VARCHAR(191) NOT NULL,
 previous_json JSON NULL, revised_json JSON NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY review_history(review_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS school_lesson_review_settings (
 id TINYINT PRIMARY KEY, ai_enabled TINYINT NOT NULL DEFAULT 0, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
INSERT IGNORE INTO school_lesson_review_settings(id,ai_enabled) VALUES(1,0);
