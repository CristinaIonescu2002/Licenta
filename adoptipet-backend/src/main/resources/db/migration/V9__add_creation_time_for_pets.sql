SET search_path = project, pg_catalog;

ALTER TABLE pets
ADD COLUMN updated_time TIMESTAMP;

UPDATE pets
SET updated_time = creation_time;

ALTER TABLE pets
ALTER COLUMN updated_time SET DEFAULT NOW();