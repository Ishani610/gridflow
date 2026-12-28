-- GridFlow relational schema (MySQL 8 / TiDB compatible).
-- Safe to run repeatedly: every statement is CREATE TABLE IF NOT EXISTS.
-- All DATETIME values are stored in UTC.

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(190)  NOT NULL,
  phone         VARCHAR(20)   NULL,
  account_ref   VARCHAR(40)   NULL,
  address       VARCHAR(255)  NULL,
  password_hash VARCHAR(100)  NOT NULL,
  role          ENUM('consumer','admin') NOT NULL DEFAULT 'consumer',
  token_version INT UNSIGNED  NOT NULL DEFAULT 0,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS maintenance_teams (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  lead_name  VARCHAR(100) NOT NULL,
  phone      VARCHAR(20)  NOT NULL,
  area       VARCHAR(100) NOT NULL,
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_teams_name (name)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS complaints (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference     CHAR(11)     NOT NULL,
  user_id       BIGINT UNSIGNED NOT NULL,
  consumer_name VARCHAR(100) NOT NULL,
  account_ref   VARCHAR(40)  NOT NULL,
  location      VARCHAR(255) NOT NULL,
  area          VARCHAR(100) NOT NULL,
  category      ENUM('power_outage','voltage_fluctuation','transformer_fault','damaged_equipment','other') NOT NULL,
  description   TEXT         NOT NULL,
  incident_at   DATETIME     NOT NULL,
  status        ENUM('submitted','under_review','assigned','in_progress','resolved','rejected') NOT NULL DEFAULT 'submitted',
  resolved_at   DATETIME     NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_complaints_reference (reference),
  KEY ix_complaints_user (user_id, created_at),
  KEY ix_complaints_status (status, created_at),
  KEY ix_complaints_area (area),
  KEY ix_complaints_created (created_at),
  CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- One row per assignment. The current assignment is the row with ended_at IS NULL.
CREATE TABLE IF NOT EXISTS complaint_assignments (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  complaint_id BIGINT UNSIGNED NOT NULL,
  team_id      BIGINT UNSIGNED NOT NULL,
  assigned_by  BIGINT UNSIGNED NOT NULL,
  note         VARCHAR(500) NULL,
  assigned_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at     DATETIME NULL,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_assignments_complaint (complaint_id, ended_at),
  KEY ix_assignments_team (team_id, ended_at),
  CONSTRAINT fk_assignments_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
  CONSTRAINT fk_assignments_team FOREIGN KEY (team_id) REFERENCES maintenance_teams (id) ON DELETE RESTRICT,
  CONSTRAINT fk_assignments_admin FOREIGN KEY (assigned_by) REFERENCES users (id) ON DELETE RESTRICT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS status_history (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  complaint_id BIGINT UNSIGNED NOT NULL,
  from_status  VARCHAR(20)  NULL,
  to_status    VARCHAR(20)  NOT NULL,
  note         VARCHAR(500) NULL,
  changed_by   BIGINT UNSIGNED NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_history_complaint (complaint_id, id),
  CONSTRAINT fk_history_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
  CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES users (id) ON DELETE RESTRICT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Messages sent from the public contact form.
CREATE TABLE IF NOT EXISTS contact_messages (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(190)  NOT NULL,
  message    TEXT          NOT NULL,
  handled_at DATETIME      NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_messages_created (created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
