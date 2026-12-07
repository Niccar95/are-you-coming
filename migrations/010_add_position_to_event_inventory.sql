-- 010_add_position_to_event_inventory.sql
-- Update to event inventory table to also have a position property


BEGIN;

ALTER TABLE event_inventory ADD COLUMN position INTEGER NOT NULL DEFAULT 0;

COMMIT;