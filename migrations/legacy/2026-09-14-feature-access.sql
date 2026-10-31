-- Add per-user feature access (JSON array of section IDs).
-- NULL for admin/developer (implicit full access).
-- Array for teachers: only these features are visible in the admin panel.

ALTER TABLE users
  ADD COLUMN feature_access JSON DEFAULT NULL
    COMMENT 'Array of feature IDs a teacher can access. NULL = full for admin/dev.';
