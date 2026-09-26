CREATE TABLE IF NOT EXISTS content_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  content_type ENUM(
    'school_stage','school_grade','school_branch','school_subject',
    'school_term','school_unit','school_lesson',
    'course','course_unit','course_lesson',
    'marketplace_book','marketplace_book_unit','marketplace_book_lesson'
  ) NOT NULL,
  content_id VARCHAR(64) NOT NULL,
  role ENUM('owner','editor','reviewer','viewer') NOT NULL DEFAULT 'owner',
  scope ENUM('self','descendants') NOT NULL DEFAULT 'descendants',
  assigned_by INT NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  note VARCHAR(255) NULL,
  UNIQUE KEY uniq_assignment (user_id, content_type, content_id),
  KEY idx_user (user_id),
  KEY idx_content (content_type, content_id),
  KEY idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
