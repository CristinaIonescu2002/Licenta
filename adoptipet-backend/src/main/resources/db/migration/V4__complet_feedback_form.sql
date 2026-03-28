SET search_path = project, pg_catalog;

ALTER TABLE feedback_form
ADD COLUMN reason VARCHAR(100),
ADD COLUMN user_type VARCHAR(50),
ADD COLUMN terms_accepted BOOLEAN DEFAULT FALSE;
