-- =====================================================
-- Krishi Mitra database (MySQL)
-- Run this file first, then data.sql
--
-- Entities (7): role, users, season, crop, pest_disease, scheme, document
-- Relationships:
--   role    1 --- N  users         (a user has one role: Admin or Manager)
--   users   1 --- N  crop          (added_by: who added the crop)
--   users   1 --- N  scheme        (added_by: who added the scheme)
--   season  1 --- N  crop          (a crop belongs to one season)
--   crop    M --- N  pest_disease  (table: crop_pest_disease)
--   scheme  M --- N  document      (table: scheme_document)
-- Every text column has an English (_en) and a Kannada (_kn) version.
-- =====================================================

DROP DATABASE IF EXISTS krishimitra;
CREATE DATABASE krishimitra CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE krishimitra;


-- Entity: ROLE (Admin can change data, Manager can only view)
CREATE TABLE role (
    role_id      INT PRIMARY KEY AUTO_INCREMENT,
    role_name    VARCHAR(20)  NOT NULL UNIQUE,
    description  VARCHAR(150) NOT NULL
);


-- Entity: USERS (people who log in to the admin area; role_id is a foreign key to ROLE)
CREATE TABLE users (
    user_id        INT PRIMARY KEY AUTO_INCREMENT,
    username       VARCHAR(30)  NOT NULL UNIQUE,
    password_hash  VARCHAR(200) NOT NULL,
    full_name      VARCHAR(60)  NOT NULL,
    role_id        INT          NOT NULL,
    FOREIGN KEY (role_id) REFERENCES role(role_id)
);


-- Entity 1: SEASON
CREATE TABLE season (
    season_id       INT PRIMARY KEY AUTO_INCREMENT,
    season_name_en  VARCHAR(30)  NOT NULL UNIQUE,
    season_name_kn  VARCHAR(60)  NOT NULL,
    months_en       VARCHAR(80)  NOT NULL,
    months_kn       VARCHAR(120) NOT NULL
);


-- Entity 2: CROP (season_id is a foreign key to SEASON)
CREATE TABLE crop (
    crop_id         INT PRIMARY KEY AUTO_INCREMENT,
    crop_name_en    VARCHAR(40)  NOT NULL UNIQUE,
    crop_name_kn    VARCHAR(60)  NOT NULL,
    season_id       INT          NOT NULL,
    duration_days   INT          NOT NULL CHECK (duration_days > 0),
    soil_en         TEXT         NOT NULL,
    soil_kn         TEXT         NOT NULL,
    sowing_en       TEXT         NOT NULL,
    sowing_kn       TEXT         NOT NULL,
    irrigation_en   TEXT         NOT NULL,
    irrigation_kn   TEXT         NOT NULL,
    fertilizer_en   TEXT         NOT NULL,
    fertilizer_kn   TEXT         NOT NULL,
    added_by        INT          NOT NULL,
    added_on        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (season_id) REFERENCES season(season_id),
    FOREIGN KEY (added_by)  REFERENCES users(user_id)
);


-- Entity 3: PEST_DISEASE
CREATE TABLE pest_disease (
    problem_id       INT PRIMARY KEY AUTO_INCREMENT,
    problem_name_en  VARCHAR(60)  NOT NULL UNIQUE,
    problem_name_kn  VARCHAR(100) NOT NULL,
    problem_type     ENUM('Pest', 'Disease') NOT NULL,
    symptoms_en      TEXT         NOT NULL,
    symptoms_kn      TEXT         NOT NULL,
    control_en       TEXT         NOT NULL,
    control_kn       TEXT         NOT NULL
);


-- Relationship table: CROP (M) --- (N) PEST_DISEASE
CREATE TABLE crop_pest_disease (
    crop_id     INT NOT NULL,
    problem_id  INT NOT NULL,
    PRIMARY KEY (crop_id, problem_id),
    FOREIGN KEY (crop_id)    REFERENCES crop(crop_id)         ON DELETE CASCADE,
    FOREIGN KEY (problem_id) REFERENCES pest_disease(problem_id) ON DELETE CASCADE
);


-- Entity 4: SCHEME
CREATE TABLE scheme (
    scheme_id          INT PRIMARY KEY AUTO_INCREMENT,
    scheme_name_en     VARCHAR(100) NOT NULL UNIQUE,
    scheme_name_kn     VARCHAR(150) NOT NULL,
    category_en        VARCHAR(40)  NOT NULL,
    category_kn        VARCHAR(60)  NOT NULL,
    launch_year        INT          NOT NULL,
    purpose_en         TEXT         NOT NULL,
    purpose_kn         TEXT         NOT NULL,
    eligibility_en     TEXT         NOT NULL,
    eligibility_kn     TEXT         NOT NULL,
    how_to_apply_en    TEXT         NOT NULL,
    how_to_apply_kn    TEXT         NOT NULL,
    where_to_apply_en  TEXT         NOT NULL,
    where_to_apply_kn  TEXT         NOT NULL,
    official_link      VARCHAR(200) NOT NULL,
    added_by           INT          NOT NULL,
    added_on           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (added_by) REFERENCES users(user_id)
);


-- Entity 5: DOCUMENT
CREATE TABLE document (
    document_id       INT PRIMARY KEY AUTO_INCREMENT,
    document_name_en  VARCHAR(80)  NOT NULL UNIQUE,
    document_name_kn  VARCHAR(120) NOT NULL
);


-- Relationship table: SCHEME (M) --- (N) DOCUMENT
CREATE TABLE scheme_document (
    scheme_id    INT NOT NULL,
    document_id  INT NOT NULL,
    PRIMARY KEY (scheme_id, document_id),
    FOREIGN KEY (scheme_id)   REFERENCES scheme(scheme_id)     ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES document(document_id) ON DELETE CASCADE
);
