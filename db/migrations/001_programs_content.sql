-- Upgrades the programs table for CMS-managed content (short title + JSON stats).
-- Idempotent: each ALTER is guarded by an information_schema check so this file
-- is safe to run on every `npm run db:migrate`, before or after schema.sql.

SET @add_short_title := (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE programs ADD COLUMN short_title VARCHAR(255) NOT NULL DEFAULT ''''',
    'SELECT 1')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'programs' AND COLUMN_NAME = 'short_title'
);
PREPARE stmt FROM @add_short_title;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @add_stats := (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE programs ADD COLUMN stats JSON NULL',
    'SELECT 1')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'programs' AND COLUMN_NAME = 'stats'
);
PREPARE stmt FROM @add_stats;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
