-- Additive, rerunnable: existing stories and learning progress are retained.
CREATE TABLE IF NOT EXISTS story_learning_meta (
  story_id VARCHAR(50) NOT NULL PRIMARY KEY,
  level_label VARCHAR(20) NOT NULL,
  scene VARCHAR(30) NOT NULL,
  image_index TINYINT UNSIGNED NOT NULL DEFAULT 0,
  questions LONGTEXT NOT NULL,
  FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS story_line_translations (
  line_id VARCHAR(50) NOT NULL,
  lang VARCHAR(10) NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY(line_id, lang),
  FOREIGN KEY (line_id) REFERENCES story_lines(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS story_progress (
  user_id INT NOT NULL,
  story_id VARCHAR(50) NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(user_id, story_id),
  FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
