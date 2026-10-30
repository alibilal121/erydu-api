CREATE TABLE IF NOT EXISTS school_assessment_papers (
  assessment_id VARCHAR(36) NOT NULL PRIMARY KEY,
  marketplace_book_id VARCHAR(36) NULL,
  year SMALLINT NULL,
  round_code VARCHAR(24) NULL,
  source_url VARCHAR(512) NULL,
  ai_enabled TINYINT(1) NOT NULL DEFAULT 0,
  human_required TINYINT(1) NOT NULL DEFAULT 1,
  paper_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_written_paper_assessment FOREIGN KEY (assessment_id) REFERENCES school_assessments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_assessment_written_reviews (
  attempt_id VARCHAR(36) NOT NULL PRIMARY KEY,
  assessment_id VARCHAR(36) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'awaiting_review',
  ai_status VARCHAR(24) NOT NULL DEFAULT 'not_requested',
  paper_json LONGTEXT NOT NULL,
  responses_json LONGTEXT NOT NULL,
  ai_json LONGTEXT NULL,
  human_json LONGTEXT NULL,
  reviewer_id VARCHAR(36) NULL,
  reviewed_at DATETIME NULL,
  ai_started_at DATETIME NULL,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_written_review_status (status, assessment_id),
  CONSTRAINT fk_written_review_attempt FOREIGN KEY (attempt_id) REFERENCES school_assessment_attempts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_assessment_review_audit (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  attempt_id VARCHAR(36) NOT NULL,
  reviewer_id VARCHAR(36) NOT NULL,
  previous_json LONGTEXT NULL,
  revised_json LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_written_audit_attempt (attempt_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
