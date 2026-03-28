SET search_path = project, pg_catalog;

CREATE TABLE project.password_reset_tokens (
   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   username VARCHAR(255) NOT NULL,
   code VARCHAR(10) NOT NULL,
   expiration TIMESTAMP NOT NULL
);