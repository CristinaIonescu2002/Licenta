SET search_path = project, pg_catalog;

ALTER TABLE pets
ADD COLUMN behavior TEXT,
ADD COLUMN medical_history TEXT,
ADD COLUMN compatibility TEXT;

ALTER TABLE feedback_form
ADD COLUMN solved BOOLEAN DEFAULT FALSE;