-- 013 — "Hear it": searchable library of real-speech video clips.
-- A video (YouTube embed or uploaded file) has timed subtitle lines;
-- learners search a word and play the exact moment it is said.
-- Additive only: no existing table is altered.

CREATE TABLE IF NOT EXISTS clip_videos (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lang          VARCHAR(12)  NOT NULL,                 -- BCP-47 primary tag: zh, ar, en, es, tr …
  source        ENUM('youtube','upload') NOT NULL,
  youtube_id    VARCHAR(20)  NULL,
  media_url     VARCHAR(500) NULL,
  title         VARCHAR(255) NOT NULL,
  speaker       VARCHAR(120) NULL,
  accent        VARCHAR(60)  NULL,                     -- e.g. "Beijing", "Egyptian", "UK"
  level         VARCHAR(20)  NULL,                     -- e.g. "A1", "HSK1"
  rights        ENUM('own','permission','cc','other') NOT NULL,
  rights_note   VARCHAR(500) NULL,                     -- licence link / who gave permission
  duration_ms   INT UNSIGNED NULL,
  status        ENUM('draft','published') NOT NULL DEFAULT 'draft',
  created_by    INT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_cv_lang_status (lang, status),
  KEY idx_cv_youtube (youtube_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS clip_segments (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  video_id      INT UNSIGNED NOT NULL,
  start_ms      INT UNSIGNED NOT NULL,
  end_ms        INT UNSIGNED NOT NULL,
  text          VARCHAR(1000) NOT NULL,
  translation   VARCHAR(1000) NULL,
  romanization  VARCHAR(1000) NULL,                    -- pinyin, transliteration …
  text_norm     VARCHAR(1200) NOT NULL DEFAULT '',     -- ' w1 w2 ' folded words (whole-word search)
  text_compact  VARCHAR(1000) NOT NULL DEFAULT '',     -- folded letters only (CJK/Thai substring search)
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_cs_video_time (video_id, start_ms),
  CONSTRAINT fk_cs_video FOREIGN KEY (video_id) REFERENCES clip_videos (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- utf8mb4_bin: the search columns are already folded by the API
-- (services/clips/text.js); a binary collation keeps LIKE exact for
-- every script (unicode_ci treats some CJK/emoji as equal).

-- XP for completing a video-clip exercise is the exercise's own xp_reward;
-- nothing to add to xp_rules.
