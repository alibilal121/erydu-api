-- ═══════════════════════════════════════════════════════════════
--  006_adventure_game.sql
--  Adventure Game Track — 11 tables, all prefixed adventure_
--  Phaser 3 HTML5 game — additive, isolated from both other tracks.
-- ═══════════════════════════════════════════════════════════════

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ─────────────────────────────────────────────────────────────
--  1. LOCATIONS (2 tables)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS adventure_locations (
  id                VARCHAR(36) PRIMARY KEY,
  code              VARCHAR(48) NOT NULL UNIQUE,   -- 'babylon', 'baghdad', 'ur'
  title_ar          VARCHAR(255) NOT NULL,
  title_en          VARCHAR(255),
  title_ku          VARCHAR(255),
  description_ar    TEXT,
  description_en    TEXT,
  background_url    VARCHAR(512) NOT NULL,
  thumbnail_url     VARCHAR(512),
  fact_text_ar      TEXT,
  fact_text_en      TEXT,
  unlock_order      INT NOT NULL DEFAULT 0,
  unlock_requirement_json JSON,       -- { min_lessons: 5, min_level: 3, prerequisite_location: 'x' }
  reward_item_id    VARCHAR(36),
  reward_xp         INT DEFAULT 0,
  reward_gems       INT DEFAULT 0,
  status            ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order  (unlock_order),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS adventure_location_hotspots (
  id            VARCHAR(36) PRIMARY KEY,
  location_id   VARCHAR(36) NOT NULL,
  title_ar      VARCHAR(255),
  title_en      VARCHAR(255),
  description_ar TEXT,
  x_ratio       DECIMAL(5,4) NOT NULL,  -- 0..1 of background width
  y_ratio       DECIMAL(5,4) NOT NULL,
  icon_url      VARCHAR(512),
  action_type   ENUM('fact','quest','item','npc','exit') NOT NULL DEFAULT 'fact',
  action_payload_json JSON,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_location (location_id),
  CONSTRAINT fk_hs_loc FOREIGN KEY (location_id) REFERENCES adventure_locations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────────────────────
--  2. PROGRESS (2 tables)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS adventure_progress (
  user_id              INT(11) PRIMARY KEY,
  current_location_id  VARCHAR(36),
  steps_within_segment INT NOT NULL DEFAULT 0,
  unlocked_location_ids JSON,          -- array of location ids
  last_advanced_at     TIMESTAMP NULL,
  updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_prog_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_prog_loc  FOREIGN KEY (current_location_id) REFERENCES adventure_locations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS adventure_unlocks (
  id           VARCHAR(36) PRIMARY KEY,
  user_id      INT(11) NOT NULL,
  location_id  VARCHAR(36) NOT NULL,
  unlocked_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_loc (user_id, location_id),
  INDEX idx_user (user_id),
  CONSTRAINT fk_unl_user FOREIGN KEY (user_id)     REFERENCES users(id)                ON DELETE CASCADE,
  CONSTRAINT fk_unl_loc  FOREIGN KEY (location_id) REFERENCES adventure_locations(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────────────────────
--  3. AVATARS (3 tables)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS avatar_bases (
  id            VARCHAR(36) PRIMARY KEY,
  code          VARCHAR(48) NOT NULL UNIQUE,   -- 'boy', 'girl'
  title_ar      VARCHAR(128) NOT NULL,
  title_en      VARCHAR(128),
  sprite_url    VARCHAR(512) NOT NULL,         -- sprite sheet
  preview_url   VARCHAR(512),                  -- static preview
  frame_count   INT NOT NULL DEFAULT 4,
  animations_json JSON,                        -- { "walk_down": [0,1,2,3], ... }
  is_free       TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS avatar_cosmetics (
  id            VARCHAR(36) PRIMARY KEY,
  code          VARCHAR(64) NOT NULL UNIQUE,
  layer_type    ENUM('hair','outfit_top','outfit_bottom','accessory','held_item') NOT NULL,
  title_ar      VARCHAR(128) NOT NULL,
  title_en      VARCHAR(128),
  sprite_url    VARCHAR(512) NOT NULL,
  preview_url   VARCHAR(512),
  unlock_price_gems INT DEFAULT 0,
  unlock_xp     INT DEFAULT 0,
  is_default    TINYINT(1) NOT NULL DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_layer (layer_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_avatars (
  user_id              INT(11) PRIMARY KEY,
  base_id              VARCHAR(36) NOT NULL,
  equipped_hair_id     VARCHAR(36),
  equipped_top_id      VARCHAR(36),
  equipped_bottom_id   VARCHAR(36),
  equipped_accessory_id VARCHAR(36),
  equipped_item_id     VARCHAR(36),
  owned_cosmetic_ids   JSON,                    -- array
  updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ua_user FOREIGN KEY (user_id) REFERENCES users(id)              ON DELETE CASCADE,
  CONSTRAINT fk_ua_base FOREIGN KEY (base_id) REFERENCES avatar_bases(id)       ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────────────────────
--  4. ITEMS & INVENTORY (2 tables)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS adventure_items (
  id            VARCHAR(36) PRIMARY KEY,
  code          VARCHAR(64) NOT NULL UNIQUE,
  title_ar      VARCHAR(255) NOT NULL,
  title_en      VARCHAR(255),
  description_ar TEXT,
  icon_url      VARCHAR(512),
  rarity        ENUM('common','uncommon','rare','epic','legendary') NOT NULL DEFAULT 'common',
  item_type     ENUM('artifact','coin','key','decoration') NOT NULL DEFAULT 'artifact',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_adventure_inventory (
  id           VARCHAR(36) PRIMARY KEY,
  user_id      INT(11) NOT NULL,
  item_id      VARCHAR(36) NOT NULL,
  quantity     INT NOT NULL DEFAULT 1,
  acquired_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_item (user_id, item_id),
  INDEX idx_user (user_id),
  CONSTRAINT fk_inv_user FOREIGN KEY (user_id) REFERENCES users(id)            ON DELETE CASCADE,
  CONSTRAINT fk_inv_item FOREIGN KEY (item_id) REFERENCES adventure_items(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─────────────────────────────────────────────────────────────
--  5. QUESTS (2 tables)
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS adventure_quests (
  id             VARCHAR(36) PRIMARY KEY,
  code           VARCHAR(64) NOT NULL UNIQUE,
  title_ar       VARCHAR(255) NOT NULL,
  title_en       VARCHAR(255),
  description_ar TEXT,
  location_id    VARCHAR(36),
  requirement_json JSON,               -- { type: 'visit', location_id: x }
  reward_xp      INT DEFAULT 0,
  reward_gems    INT DEFAULT 0,
  reward_item_id VARCHAR(36),
  chain_order    INT DEFAULT 0,
  chain_group    VARCHAR(48),
  status         ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_location (location_id),
  CONSTRAINT fk_q_loc FOREIGN KEY (location_id) REFERENCES adventure_locations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_adventure_quests (
  id           VARCHAR(36) PRIMARY KEY,
  user_id      INT(11) NOT NULL,
  quest_id     VARCHAR(36) NOT NULL,
  status       ENUM('locked','active','completed','claimed') NOT NULL DEFAULT 'active',
  progress     INT NOT NULL DEFAULT 0,
  started_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  claimed_at   TIMESTAMP NULL,
  UNIQUE KEY uk_user_quest (user_id, quest_id),
  INDEX idx_user (user_id),
  CONSTRAINT fk_uq_user  FOREIGN KEY (user_id)  REFERENCES users(id)               ON DELETE CASCADE,
  CONSTRAINT fk_uq_quest FOREIGN KEY (quest_id) REFERENCES adventure_quests(id)    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ═══════════════════════════════════════════════════════════════
--  DONE — 11 tables created (or already existing)
-- ═══════════════════════════════════════════════════════════════
