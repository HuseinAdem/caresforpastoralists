-- Seeds impact stats.
-- Program content is owned by db/migrations/003_thematic_areas.sql — do not
-- re-seed programs here or they will be resurrected after each migration.
-- Idempotent via DELETE + INSERT — safe on every migrate.

DELETE FROM impact_stats;
INSERT INTO impact_stats (value, label, sort_order) VALUES
('6,355', 'People reached across programs', 1),
('60%+', 'Direct beneficiaries who are women & girls', 2),
('275', 'Women & youth entrepreneurship graduates', 3),
('250', 'Out-of-school children returned to education', 4);
