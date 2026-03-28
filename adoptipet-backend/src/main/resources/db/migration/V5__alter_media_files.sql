SET search_path = project, pg_catalog;

ALTER TABLE media_files
ALTER COLUMN uploaded_at SET DEFAULT now();