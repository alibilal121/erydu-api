-- 012 — Spaced-repetition queue for language-course vocabulary (HSK1 pilot).
-- One row per (user, vocabulary word). Interval/ease maths lives in
-- services/srs/scheduler.js (shared with school_review_schedules).
-- Additive only: no existing table is altered.

CREATE TABLE IF NOT EXISTS vocab_review_schedules (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  vocab_id       VARCHAR(100) NOT NULL,
  course_id      VARCHAR(100) NOT NULL,
  due_at         DATETIME NOT NULL,
  interval_days  INT NOT NULL DEFAULT 1,
  ease_factor    DECIMAL(4,2) NOT NULL DEFAULT 2.50,
  repetitions    INT NOT NULL DEFAULT 0,
  lapses         INT NOT NULL DEFAULT 0,
  last_review_at DATETIME NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_vrs_user_vocab (user_id, vocab_id),
  KEY idx_vrs_user_due (user_id, due_at),
  KEY idx_vrs_user_course_due (user_id, course_id, due_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- XP for a correct review answer; read via RewardsConfig('review_correct').
INSERT IGNORE INTO xp_rules (id, action_type, label, description, xp_value, category, is_active)
VALUES ('review_correct', 'review_correct', 'Review answer correct',
        'Correct answer in the vocabulary review queue', 2, 'lesson', 1);
