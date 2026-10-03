-- WP-ALL-ENG-01: safe on MySQL and MariaDB; reruns preserve every value.
SET NAMES utf8mb4;
SET @ddl = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='courses' AND COLUMN_NAME='name_target'), 'SELECT 0 AS already_present', 'ALTER TABLE courses ADD COLUMN name_target VARCHAR(255) NULL');
PREPARE title_ddl FROM @ddl;
EXECUTE title_ddl;
DEALLOCATE PREPARE title_ddl;
SET @ddl = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='units' AND COLUMN_NAME='title_target'), 'SELECT 0 AS already_present', 'ALTER TABLE units ADD COLUMN title_target VARCHAR(255) NULL');
PREPARE title_ddl FROM @ddl;
EXECUTE title_ddl;
DEALLOCATE PREPARE title_ddl;
SET @ddl = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='lessons' AND COLUMN_NAME='title_target'), 'SELECT 0 AS already_present', 'ALTER TABLE lessons ADD COLUMN title_target VARCHAR(255) NULL');
PREPARE title_ddl FROM @ddl;
EXECUTE title_ddl;
DEALLOCATE PREPARE title_ddl;
