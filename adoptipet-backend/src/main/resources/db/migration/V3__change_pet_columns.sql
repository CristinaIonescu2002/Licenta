SET search_path = project, pg_catalog;

ALTER TABLE pets
ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE project.pets
ALTER COLUMN age TYPE VARCHAR(20);