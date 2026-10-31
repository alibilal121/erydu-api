-- 010_chat_extras.sql
-- Chat list / thread features:
--   marked_unread      — "Mark as unread" flag (WhatsApp-style). Works even when
--                        the latest messages are the user's own, which the
--                        last_read_message_id approach could not express.
--                        Cleared by ChatService.markRead.
--   cleared_message_id — per-user "Clear chat": messages with id <= this are
--                        hidden for this participant only.
--   chat_reports       — "Report" from the thread menu / contact info.

ALTER TABLE `conversation_participants`
  ADD COLUMN IF NOT EXISTS `marked_unread` TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `cleared_message_id` INT(11) NULL DEFAULT NULL;

CREATE TABLE IF NOT EXISTS `chat_reports` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `reporter_id` INT(11) NOT NULL,
  `conversation_id` INT(11) NOT NULL,
  `reported_user_id` INT(11) NULL DEFAULT NULL,
  `reason` VARCHAR(500) NULL DEFAULT NULL,
  `status` ENUM('open','reviewed','dismissed') NOT NULL DEFAULT 'open',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_chat_reports_conv` (`conversation_id`),
  KEY `idx_chat_reports_status` (`status`)
);

-- Stars are private per user (WhatsApp semantics). messages.starred_at was
-- global — starring a message starred it for every participant. It had no
-- rows set when this migration was written, so nothing is carried over.
CREATE TABLE IF NOT EXISTS `message_stars` (
  `user_id` INT(11) NOT NULL,
  `message_id` INT(11) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `message_id`),
  KEY `idx_message_stars_message` (`message_id`)
);
