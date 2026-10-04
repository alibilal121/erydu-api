-- Preserve Arabic support text for vocabulary examples. Safe to run twice.
SET NAMES utf8mb4;
SET @ddl = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='vocabulary' AND COLUMN_NAME='example_translation_ar'), 'SELECT 0 AS already_present', 'ALTER TABLE vocabulary ADD COLUMN example_translation_ar TEXT NULL');
PREPARE example_ar_ddl FROM @ddl;
EXECUTE example_ar_ddl;
DEALLOCATE PREPARE example_ar_ddl;
