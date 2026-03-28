SET search_path = project, pg_catalog;

ALTER TABLE pets
ADD COLUMN age INTEGER,
ADD COLUMN is_adopted BOOLEAN DEFAULT false;
