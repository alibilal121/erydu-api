-- The language a book is written/read in, and the learner stage it suits. Both optional. Safe to run twice.
ALTER TABLE marketplace_books ADD COLUMN IF NOT EXISTS `language` VARCHAR(8) NULL DEFAULT NULL;
ALTER TABLE marketplace_books ADD COLUMN IF NOT EXISTS `stage` VARCHAR(12) NULL DEFAULT NULL;
