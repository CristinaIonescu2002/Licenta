SET search_path = project, pg_catalog;

ALTER TABLE pets
ADD COLUMN updated_time TIMESTAMP DEFAULT NOW();