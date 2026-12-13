-- Creates the lookup indexes for databases created before they moved inline
-- into db/schema.sql. Idempotent via information_schema.STATISTICS guards.

SET @idx_posts := (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE posts ADD INDEX idx_posts_published_at (published_at DESC)',
    'SELECT 1')
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'posts' AND INDEX_NAME = 'idx_posts_published_at'
);
PREPARE stmt FROM @idx_posts;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @idx_events := (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE events ADD INDEX idx_events_event_date (event_date)',
    'SELECT 1')
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'events' AND INDEX_NAME = 'idx_events_event_date'
);
PREPARE stmt FROM @idx_events;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @idx_gallery := (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE gallery_items ADD INDEX idx_gallery_created_at (created_at DESC)',
    'SELECT 1')
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'gallery_items' AND INDEX_NAME = 'idx_gallery_created_at'
);
PREPARE stmt FROM @idx_gallery;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
