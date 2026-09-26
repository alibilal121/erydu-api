-- 011_one_reaction_per_user.sql
-- One reaction per user per message (WhatsApp semantics): a new emoji
-- replaces the old one, the same emoji again removes it. The old unique key
-- was (message_id, user_id, emoji), which allowed one user to hold several
-- different emojis on a message; the API's read-then-write replace was not
-- atomic, so fast taps could leave duplicates.

-- Keep only each user's newest reaction per message before adding the key.
DELETE r FROM message_reactions r
JOIN message_reactions newer
  ON newer.message_id = r.message_id
 AND newer.user_id = r.user_id
 AND newer.id > r.id;

ALTER TABLE `message_reactions`
  DROP INDEX IF EXISTS `uq_msg_user_emoji`,
  ADD UNIQUE KEY IF NOT EXISTS `uq_msg_user` (`message_id`, `user_id`);

-- utf8mb4_general_ci compares every 4-byte emoji as EQUAL ('😂' = '👍' is true),
-- so "same emoji → toggle off" matched a different emoji and deleted it.
-- Emoji must be compared byte-for-byte.
ALTER TABLE `message_reactions`
  MODIFY `emoji` VARCHAR(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL;
