-- 008_adventure_gate_game_type.sql
-- Every gate (= one published lesson) declares which arcade mini-game it runs.
-- NULL means "not authored yet" and the service falls back to a deterministic
-- rotation, so no subject is hardcoded to a single game.
--
-- adventure_locations.default_game_type lets a book set a house default that
-- its lessons inherit when they have not chosen one themselves.

ALTER TABLE `school_lessons`
  ADD COLUMN `game_type` ENUM('catcher','snake','cannon') NULL DEFAULT NULL
  AFTER `estimated_minutes`;

ALTER TABLE `adventure_locations`
  ADD COLUMN `default_game_type` ENUM('catcher','snake','cannon') NULL DEFAULT NULL
  AFTER `accent_color`;
