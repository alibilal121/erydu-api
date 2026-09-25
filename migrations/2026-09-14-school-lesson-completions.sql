-- Persistent per-user school-lesson completion record.
-- One row per (user, lesson). Upsert on re-finish.
-- Uses utf8mb4_unicode_ci to match school_lessons.id (avoids the collation
-- mismatch that makes lesson_attempts unusable for school joins).

CREATE TABLE IF NOT EXISTS school_lesson_completions (
  id                          VARCHAR(36)  NOT NULL,
  user_id                     INT(11)      NOT NULL,
  lesson_id                   VARCHAR(50)  NOT NULL,
  completed_at                TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  score                       DECIMAL(4,3) NOT NULL DEFAULT 0.000,
  passed                      TINYINT(1)   NOT NULL DEFAULT 1,
  xp_earned                   INT          NOT NULL DEFAULT 0,
  gems_earned                 INT          NOT NULL DEFAULT 0,
  interactive_blocks_total    INT          NOT NULL DEFAULT 0,
  interactive_blocks_correct  INT          NOT NULL DEFAULT 0,

  PRIMARY KEY (id),
  UNIQUE KEY uq_user_lesson (user_id, lesson_id),
  KEY idx_user              (user_id),
  KEY idx_lesson            (lesson_id),
  KEY idx_user_completed    (user_id, completed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
