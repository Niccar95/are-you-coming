-- 011_add_image_to_inventory_items.sql
-- Update to inventory item table to also have a image property


BEGIN;

ALTER TABLE inventory_items
ADD COLUMN image TEXT;

COMMIT;