-- ═══════════════════════════════════════════════════════════════
--  007_adventure_books.sql
--  Turns adventure_locations into curriculum-linked "books"
--  Each location = one book = (grade, subject, term)
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE adventure_locations
  ADD COLUMN grade_id     VARCHAR(36) NULL,
  ADD COLUMN subject_id   VARCHAR(36) NULL,
  ADD COLUMN term_id      VARCHAR(36) NULL,
  ADD COLUMN accent_color VARCHAR(16)  NULL,
  ADD COLUMN cover_url    VARCHAR(512) NULL,
  ADD COLUMN book_order   INT NOT NULL DEFAULT 0,
  ADD INDEX idx_adv_loc_grade   (grade_id),
  ADD INDEX idx_adv_loc_subject (subject_id),
  ADD INDEX idx_adv_loc_term    (term_id),
  ADD CONSTRAINT fk_adv_loc_grade   FOREIGN KEY (grade_id)   REFERENCES school_grades(id)   ON DELETE SET NULL,
  ADD CONSTRAINT fk_adv_loc_subject FOREIGN KEY (subject_id) REFERENCES school_subjects(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_adv_loc_term    FOREIGN KEY (term_id)    REFERENCES school_terms(id)    ON DELETE SET NULL;
