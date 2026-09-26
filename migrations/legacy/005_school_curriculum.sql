
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS school_stages (
  id VARCHAR(36) PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  name_ar VARCHAR(128) NOT NULL,
  name_en VARCHAR(128) NOT NULL,
  name_ku VARCHAR(128),
  rank_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_rank (rank_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_grades (
  id VARCHAR(36) PRIMARY KEY,
  stage_id VARCHAR(36) NOT NULL,
  code VARCHAR(32) NOT NULL UNIQUE,
  name_ar VARCHAR(128) NOT NULL,
  name_en VARCHAR(128) NOT NULL,
  name_ku VARCHAR(128),
  rank_order INT NOT NULL DEFAULT 0,
  is_exam_year TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_stage (stage_id),
  CONSTRAINT fk_grades_stage FOREIGN KEY (stage_id) REFERENCES school_stages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_branches (
  id VARCHAR(36) PRIMARY KEY,
  grade_id VARCHAR(36) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name_ar VARCHAR(128) NOT NULL,
  name_en VARCHAR(128) NOT NULL,
  name_ku VARCHAR(128),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_grade_branch (grade_id, code),
  CONSTRAINT fk_branches_grade FOREIGN KEY (grade_id) REFERENCES school_grades(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_subjects (
  id VARCHAR(36) PRIMARY KEY,
  code VARCHAR(48) NOT NULL UNIQUE,
  name_ar VARCHAR(128) NOT NULL,
  name_en VARCHAR(128) NOT NULL,
  name_ku VARCHAR(128),
  icon_url VARCHAR(512),
  color VARCHAR(16),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_terms (
  id VARCHAR(36) PRIMARY KEY,
  grade_id VARCHAR(36) NOT NULL,
  subject_id VARCHAR(36) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name_ar VARCHAR(128) NOT NULL,
  name_en VARCHAR(128) NOT NULL,
  academic_year VARCHAR(16),
  rank_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_grade_subject_term (grade_id, subject_id, code),
  INDEX idx_subject (subject_id),
  CONSTRAINT fk_terms_grade FOREIGN KEY (grade_id) REFERENCES school_grades(id) ON DELETE CASCADE,
  CONSTRAINT fk_terms_subject FOREIGN KEY (subject_id) REFERENCES school_subjects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_units (
  id VARCHAR(36) PRIMARY KEY,
  term_id VARCHAR(36) NOT NULL,
  code VARCHAR(64) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255),
  title_ku VARCHAR(255),
  description TEXT,
  icon_url VARCHAR(512),
  rank_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_term (term_id),
  CONSTRAINT fk_units_term FOREIGN KEY (term_id) REFERENCES school_terms(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_lessons (
  id VARCHAR(36) PRIMARY KEY,
  unit_id VARCHAR(36) NOT NULL,
  code VARCHAR(64) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255),
  title_ku VARCHAR(255),
  summary_ar TEXT,
  content_json JSON,
  estimated_minutes INT DEFAULT 10,
  rank_order INT NOT NULL DEFAULT 0,
  status ENUM('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_unit (unit_id),
  INDEX idx_status (status),
  CONSTRAINT fk_lessons_unit FOREIGN KEY (unit_id) REFERENCES school_units(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_skills (
  id VARCHAR(36) PRIMARY KEY,
  code VARCHAR(64) NOT NULL UNIQUE,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255),
  title_ku VARCHAR(255),
  description TEXT,
  grade_id VARCHAR(36),
  subject_id VARCHAR(36),
  difficulty TINYINT NOT NULL DEFAULT 2,
  bloom_level ENUM('remember','understand','apply','analyze','evaluate','create'),
  decay_days INT DEFAULT 90,
  deprecated_at TIMESTAMP NULL,
  merged_into_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_grade (grade_id),
  INDEX idx_subject (subject_id),
  CONSTRAINT fk_skills_grade FOREIGN KEY (grade_id) REFERENCES school_grades(id) ON DELETE SET NULL,
  CONSTRAINT fk_skills_subject FOREIGN KEY (subject_id) REFERENCES school_subjects(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_skill_aliases (
  id VARCHAR(36) PRIMARY KEY,
  skill_id VARCHAR(36) NOT NULL,
  alias_text VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_skill (skill_id),
  CONSTRAINT fk_aliases_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_skill_prerequisites (
  id VARCHAR(36) PRIMARY KEY,
  skill_id VARCHAR(36) NOT NULL,
  prerequisite_id VARCHAR(36) NOT NULL,
  edge_type ENUM('requires','recommends','introduces','assesses') NOT NULL DEFAULT 'requires',
  weight DECIMAL(4,3) NOT NULL DEFAULT 1.000,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_edge (skill_id, prerequisite_id, edge_type),
  INDEX idx_skill (skill_id),
  INDEX idx_pre (prerequisite_id),
  CONSTRAINT fk_pre_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE CASCADE,
  CONSTRAINT fk_pre_req FOREIGN KEY (prerequisite_id) REFERENCES school_skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_template_schemas (
  id VARCHAR(36) PRIMARY KEY,
  code VARCHAR(48) NOT NULL UNIQUE,
  name_ar VARCHAR(128) NOT NULL,
  name_en VARCHAR(128) NOT NULL,
  genre ENUM('quiz','puzzle','arcade','sim','exam') NOT NULL DEFAULT 'quiz',
  schema_json JSON NOT NULL,
  scoring_json JSON,
  renderer_key VARCHAR(64) NOT NULL,
  version INT NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_misconceptions (
  id VARCHAR(36) PRIMARY KEY,
  skill_id VARCHAR(36),
  code VARCHAR(64) NOT NULL UNIQUE,
  description_ar TEXT NOT NULL,
  description_en TEXT,
  remediation_url VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_skill (skill_id),
  CONSTRAINT fk_misc_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_items (
  id VARCHAR(36) PRIMARY KEY,
  template_id VARCHAR(36) NOT NULL,
  lesson_id VARCHAR(36),
  code VARCHAR(64),
  payload_json JSON NOT NULL,
  difficulty DECIMAL(3,2) NOT NULL DEFAULT 1.50,
  bloom_level ENUM('remember','understand','apply','analyze','evaluate','create'),
  explanation_ar TEXT,
  hint_ar TEXT,
  status ENUM('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
  author_id VARCHAR(36),
  reviewer_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_template (template_id),
  INDEX idx_lesson (lesson_id),
  INDEX idx_status (status),
  CONSTRAINT fk_items_template FOREIGN KEY (template_id) REFERENCES school_template_schemas(id) ON DELETE RESTRICT,
  CONSTRAINT fk_items_lesson FOREIGN KEY (lesson_id) REFERENCES school_lessons(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_item_skills (
  item_id VARCHAR(36) NOT NULL,
  skill_id VARCHAR(36) NOT NULL,
  weight DECIMAL(4,3) NOT NULL DEFAULT 1.000,
  PRIMARY KEY (item_id, skill_id),
  INDEX idx_skill (skill_id),
  CONSTRAINT fk_is_item FOREIGN KEY (item_id) REFERENCES school_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_is_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_item_distractors (
  id VARCHAR(36) PRIMARY KEY,
  item_id VARCHAR(36) NOT NULL,
  option_index INT NOT NULL,
  misconception_id VARCHAR(36),
  weight DECIMAL(4,3) NOT NULL DEFAULT 1.000,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_item (item_id),
  CONSTRAINT fk_dist_item FOREIGN KEY (item_id) REFERENCES school_items(id) ON DELETE CASCADE,
  CONSTRAINT fk_dist_misc FOREIGN KEY (misconception_id) REFERENCES school_misconceptions(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_attempts (
  id VARCHAR(36) PRIMARY KEY,
  user_id INT(11) NOT NULL,
  item_id VARCHAR(36) NOT NULL,
  session_id VARCHAR(36),
  answer_json JSON,
  is_correct TINYINT(1) NOT NULL DEFAULT 0,
  score DECIMAL(4,3) NOT NULL DEFAULT 0.000,
  duration_ms INT,
  distractor_id VARCHAR(36),
  difficulty_at_time DECIMAL(3,2),
  template_code VARCHAR(48),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_time (user_id, created_at),
  INDEX idx_item (item_id),
  INDEX idx_session (session_id),
  CONSTRAINT fk_attempt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_attempt_item FOREIGN KEY (item_id) REFERENCES school_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_mastery_states (
  user_id INT(11) NOT NULL,
  skill_id VARCHAR(36) NOT NULL,
  state ENUM('unseen','learning','practiced','mastered','needs_review') NOT NULL DEFAULT 'unseen',
  mastery_score DECIMAL(4,3) NOT NULL DEFAULT 0.000,
  confidence_a DECIMAL(6,3) NOT NULL DEFAULT 1.000,
  confidence_b DECIMAL(6,3) NOT NULL DEFAULT 1.000,
  evidence_count INT NOT NULL DEFAULT 0,
  last_correct_at TIMESTAMP NULL,
  last_practiced_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, skill_id),
  INDEX idx_skill (skill_id),
  INDEX idx_state (state),
  CONSTRAINT fk_ms_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ms_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_review_schedules (
  user_id INT(11) NOT NULL,
  skill_id VARCHAR(36) NOT NULL,
  due_at TIMESTAMP NOT NULL,
  interval_days INT NOT NULL DEFAULT 1,
  ease_factor DECIMAL(4,2) NOT NULL DEFAULT 2.50,
  repetitions INT NOT NULL DEFAULT 0,
  last_review_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, skill_id),
  INDEX idx_due (due_at),
  CONSTRAINT fk_rs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rs_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_item_stats (
  item_id VARCHAR(36) PRIMARY KEY,
  attempts_total INT NOT NULL DEFAULT 0,
  attempts_correct INT NOT NULL DEFAULT 0,
  success_rate DECIMAL(4,3) NOT NULL DEFAULT 0.000,
  discrimination DECIMAL(4,3),
  avg_duration_ms INT,
  abandon_rate DECIMAL(4,3),
  last_calibrated_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_stats_item FOREIGN KEY (item_id) REFERENCES school_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_assessments (
  id VARCHAR(36) PRIMARY KEY,
  grade_id VARCHAR(36),
  subject_id VARCHAR(36),
  code VARCHAR(48) NOT NULL UNIQUE,
  title_ar VARCHAR(255) NOT NULL,
  title_en VARCHAR(255),
  kind ENUM('quiz','unit_test','term_exam','mock_exam') NOT NULL DEFAULT 'mock_exam',
  duration_minutes INT NOT NULL DEFAULT 60,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_grade (grade_id),
  INDEX idx_subject (subject_id),
  CONSTRAINT fk_asmt_grade FOREIGN KEY (grade_id) REFERENCES school_grades(id) ON DELETE SET NULL,
  CONSTRAINT fk_asmt_subject FOREIGN KEY (subject_id) REFERENCES school_subjects(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_assessment_blueprints (
  id VARCHAR(36) PRIMARY KEY,
  assessment_id VARCHAR(36) NOT NULL,
  skill_id VARCHAR(36),
  item_count INT NOT NULL DEFAULT 1,
  weight DECIMAL(4,3) NOT NULL DEFAULT 1.000,
  difficulty_min DECIMAL(3,2) DEFAULT 1.00,
  difficulty_max DECIMAL(3,2) DEFAULT 5.00,
  INDEX idx_asmt (assessment_id),
  CONSTRAINT fk_bp_asmt FOREIGN KEY (assessment_id) REFERENCES school_assessments(id) ON DELETE CASCADE,
  CONSTRAINT fk_bp_skill FOREIGN KEY (skill_id) REFERENCES school_skills(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_assessment_attempts (
  id VARCHAR(36) PRIMARY KEY,
  assessment_id VARCHAR(36) NOT NULL,
  user_id INT(11) NOT NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  submitted_at TIMESTAMP NULL,
  score DECIMAL(6,2),
  max_score DECIMAL(6,2),
  answers_json JSON,
  report_json JSON,
  INDEX idx_user (user_id, started_at),
  INDEX idx_asmt (assessment_id),
  CONSTRAINT fk_aa_asmt FOREIGN KEY (assessment_id) REFERENCES school_assessments(id) ON DELETE CASCADE,
  CONSTRAINT fk_aa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_content_versions (
  id VARCHAR(36) PRIMARY KEY,
  label VARCHAR(128) NOT NULL,
  notes TEXT,
  author_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_publish_bundles (
  id VARCHAR(36) PRIMARY KEY,
  version_id VARCHAR(36),
  grade_id VARCHAR(36),
  subject_id VARCHAR(36),
  manifest_json JSON NOT NULL,
  bundle_hash VARCHAR(128) NOT NULL,
  size_bytes BIGINT DEFAULT 0,
  status ENUM('building','ready','deployed','failed') NOT NULL DEFAULT 'building',
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_grade (grade_id),
  INDEX idx_subject (subject_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_bundle_items (
  bundle_id VARCHAR(36) NOT NULL,
  item_id VARCHAR(36) NOT NULL,
  item_hash VARCHAR(64) NOT NULL,
  PRIMARY KEY (bundle_id, item_id),
  CONSTRAINT fk_bi_bundle FOREIGN KEY (bundle_id) REFERENCES school_publish_bundles(id) ON DELETE CASCADE,
  CONSTRAINT fk_bi_item FOREIGN KEY (item_id) REFERENCES school_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_schools (
  id VARCHAR(36) PRIMARY KEY,
  name_ar VARCHAR(255) NOT NULL,
  name_en VARCHAR(255),
  city VARCHAR(128),
  governorate VARCHAR(128),
  contact_name VARCHAR(128),
  contact_phone VARCHAR(64),
  settings_json JSON,
  status ENUM('active','inactive','trial') NOT NULL DEFAULT 'trial',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_classes (
  id VARCHAR(36) PRIMARY KEY,
  school_id VARCHAR(36) NOT NULL,
  grade_id VARCHAR(36) NOT NULL,
  branch_id VARCHAR(36),
  name VARCHAR(128) NOT NULL,
  teacher_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_school (school_id),
  INDEX idx_teacher (teacher_id),
  CONSTRAINT fk_cls_school FOREIGN KEY (school_id) REFERENCES school_schools(id) ON DELETE CASCADE,
  CONSTRAINT fk_cls_grade FOREIGN KEY (grade_id) REFERENCES school_grades(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_enrollments (
  id VARCHAR(36) PRIMARY KEY,
  class_id VARCHAR(36) NOT NULL,
  user_id INT(11) NOT NULL,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('active','left','completed') NOT NULL DEFAULT 'active',
  UNIQUE KEY uk_class_user (class_id, user_id),
  INDEX idx_user (user_id),
  CONSTRAINT fk_enr_class FOREIGN KEY (class_id) REFERENCES school_classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_enr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_grade_band_configs (
  id VARCHAR(36) PRIMARY KEY,
  band_code VARCHAR(32) NOT NULL UNIQUE,
  label_ar VARCHAR(128) NOT NULL,
  label_en VARCHAR(128) NOT NULL,
  min_grade_rank INT NOT NULL,
  max_grade_rank INT NOT NULL,
  ui_shell ENUM('puzzle_first','duolingo_core','exam_focus') NOT NULL DEFAULT 'duolingo_core',
  gamification_weight JSON NOT NULL,
  default_templates JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS school_student_curriculum (
  user_id INT(11) PRIMARY KEY,
  grade_id VARCHAR(36) NOT NULL,
  branch_id VARCHAR(36),
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_grade (grade_id),
  CONSTRAINT fk_sc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_sc_grade FOREIGN KEY (grade_id) REFERENCES school_grades(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
