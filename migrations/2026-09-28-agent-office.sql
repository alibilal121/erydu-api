-- Agent Office (docs/agents/AGENT-OFFICE.md): who is working, on what, and what shipped.
-- Only metadata is stored (agent, event kind, tool name, file name, repo, branch, PR number).

CREATE TABLE IF NOT EXISTS agent_office_agents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agent VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  emoji VARCHAR(16) NULL,
  room VARCHAR(64) NOT NULL,
  color VARCHAR(16) NULL,
  repo VARCHAR(64) NULL,
  sort INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS agent_office_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  agent VARCHAR(64) NOT NULL,
  kind VARCHAR(32) NOT NULL,
  tool VARCHAR(40) NULL,
  target VARCHAR(160) NULL,
  repo VARCHAR(64) NULL,
  branch VARCHAR(120) NULL,
  pr_number INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_aoe_agent_time (agent, created_at),
  KEY idx_aoe_time (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS agent_office_health (
  feature VARCHAR(8) NOT NULL PRIMARY KEY,
  red INT NOT NULL DEFAULT 0,
  orange INT NOT NULL DEFAULT 0,
  yellow INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Characters, from docs/agents/feature-agents/roster.json
INSERT INTO agent_office_agents (agent, title, emoji, room, color, repo, sort) VALUES
  ('owner-api', 'API owner', '⚙️', 'Engine Room', '#2B6E63', 'erydu-api', 1),
  ('owner-web', 'Web owner', '🖥️', 'Engine Room', '#2B6E63', 'daybook-web', 2),
  ('owner-admin', 'Admin owner', '🧭', 'Engine Room', '#2B6E63', 'daybook-admin', 3),
  ('owner-app', 'App owner', '📱', 'Engine Room', '#2B6E63', 'daybook-app', 4),
  ('owner-pipeline', 'Pipeline owner', '🎞️', 'Media Lab', '#2B6E63', 'daybook-pipeline', 5),
  ('f01-accounts-security', 'F1 Accounts & Security', '🔐', 'Security Office', '#2f6f5e', NULL, 6),
  ('f02-language-learning', 'F2 Language Learning', '📘', 'Learning Floor', '#3f8f6b', NULL, 7),
  ('f03-content-studio', 'F3 Content Studio', '🎨', 'Studio', '#b0763a', NULL, 8),
  ('f04-review-srs', 'F4 Review & SRS', '🔁', 'Learning Floor', '#4a9a8a', NULL, 9),
  ('f05-practice', 'F5 Practice', '🎤', 'Practice Room', '#5b7fb0', NULL, 10),
  ('f06-economy-gamification', 'F6 Economy & Gamification', '💎', 'Game Room', '#8a5bb0', NULL, 11),
  ('f07-school-curriculum', 'F7 School Curriculum', '🏫', 'School Wing', '#2f7fa0', NULL, 12),
  ('f08-adventure', 'F8 Adventure', '🗺️', 'Game Room', '#a0662f', NULL, 13),
  ('f09-marketplace-payments', 'F9 Marketplace & Payments', '🛒', 'Shop', '#b04a4a', NULL, 14),
  ('f10-chat-social', 'F10 Chat & Social', '💬', 'Comms Hub', '#3a8fb0', NULL, 15),
  ('f11-notifications', 'F11 Notifications', '🔔', 'Comms Hub', '#c0902f', NULL, 16),
  ('f12-i18n-design', 'F12 i18n, Content Pages & Design', '🌍', 'Design Corner', '#2f8f8f', NULL, 17),
  ('f13-hear-it', 'F13 Hear it (clips)', '🎬', 'Media Lab', '#6b5bb0', NULL, 18),
  ('f14-daybook-life', 'F14 Daybook Life', '🌱', 'Life Corner', '#6b8f3a', NULL, 19),
  ('f15-admin-ops', 'F15 Admin Platform & Ops', '🛠️', 'Control Room', '#4a4a6b', NULL, 20)
ON DUPLICATE KEY UPDATE title = VALUES(title), emoji = VALUES(emoji), room = VALUES(room), color = VALUES(color), repo = VALUES(repo), sort = VALUES(sort);
