CREATE TABLE IF NOT EXISTS school_lesson_activity_progress (
 user_id VARCHAR(191) NOT NULL,
 lesson_id VARCHAR(191) NOT NULL,
 task_id VARCHAR(191) NOT NULL,
 content_revision VARCHAR(20) NOT NULL,
 kind VARCHAR(16) NOT NULL,
 task_total INT UNSIGNED NOT NULL DEFAULT 0,
 completed TINYINT(1) NOT NULL DEFAULT 0,
 is_correct TINYINT(1) NULL,
 answer_json JSON NULL,
 wrong_count INT UNSIGNED NOT NULL DEFAULT 0,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,lesson_id,task_id),
 KEY school_activity_mistakes(user_id,kind,is_correct,updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_lesson_activity_rewards (
 user_id VARCHAR(191) NOT NULL,
 lesson_id VARCHAR(191) NOT NULL,
 xp_earned INT UNSIGNED NOT NULL DEFAULT 0,
 gems_earned INT UNSIGNED NOT NULL DEFAULT 0,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
