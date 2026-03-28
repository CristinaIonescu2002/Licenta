SET search_path = project, pg_catalog;

ALTER TABLE pets
ADD COLUMN profile_image_id UUID;

ALTER TABLE pets
ADD CONSTRAINT fk_profile_image
FOREIGN KEY (profile_image_id) REFERENCES media_files(id)
ON DELETE SET NULL;