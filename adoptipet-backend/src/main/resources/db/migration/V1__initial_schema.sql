CREATE SCHEMA IF NOT EXISTS project;
SET search_path = project, pg_catalog;

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    type_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    creation_time TIMESTAMP
);

INSERT INTO roles (type_name, description, creation_time) VALUES
    ('ADMIN', 'Are acces complet', NOW()),
    ('NORMAL', 'Utilizator standard', NOW()),
    ('ADAPOST', 'Reprezentant al unui adapost', NOW());

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    email VARCHAR(150) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    has_shelter BOOLEAN DEFAULT false,
    creation_time TIMESTAMP DEFAULT NOW(),
    role_id INTEGER NOT NULL,
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

CREATE TABLE shelters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    telephone VARCHAR(20),
    email VARCHAR(150),
    description TEXT,
    user_id UUID UNIQUE NOT NULL,
    CONSTRAINT fk_shelter_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pets (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    user_id UUID,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE media_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pet_id UUID NOT NULL,
    file_name VARCHAR(255),
    s3_key VARCHAR(512) NOT NULL,
    url TEXT,
    content_type VARCHAR(100),
    uploaded_at TIMESTAMP DEFAULT now(),
    CONSTRAINT fk_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE TABLE feedback_form (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    creation_time TIMESTAMP
);

