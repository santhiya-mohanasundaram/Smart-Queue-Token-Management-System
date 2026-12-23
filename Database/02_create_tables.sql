-- ============================================================================
-- Smart Queue & Token Management System - Hospital Edition
-- File: 02_create_tables.sql
-- Compatibility: MySQL 8.0 / MySQL Workbench
-- Description: Creates all 9 core tables using InnoDB and utf8mb4.
--              Enforces primary keys, UNIQUE rules, ENUM values, and CHECK
--              constraints. Foreign keys and secondary indexes are applied
--              in 03_foreign_keys.sql and 04_indexes.sql respectively.
-- ============================================================================

USE smart_queue_db;

-- ----------------------------------------------------------------------------
-- Table 1: users
-- Stores authentication accounts for Admin and Staff only.
-- (Patients do NOT require accounts or login.)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  password     VARCHAR(255) NOT NULL COMMENT 'Store BCrypt/Argon2 password hash in production',
  role         ENUM('ADMIN', 'STAFF') NOT NULL,
  status       ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT chk_users_email_format CHECK (email LIKE '%_@_%._%')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 2: departments
-- Stores hospital outpatient and service departments.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  department_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL,
  description     VARCHAR(255) NULL,
  status          ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_departments_name UNIQUE (department_name),
  CONSTRAINT chk_departments_name_nonempty CHECK (CHAR_LENGTH(TRIM(department_name)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 3: doctors
-- Stores doctors assigned to hospital departments.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctors (
  doctor_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  doctor_name    VARCHAR(120) NOT NULL,
  department_id  INT UNSIGNED NOT NULL,
  specialization VARCHAR(120) NOT NULL,
  phone          VARCHAR(20) NULL,
  status         ENUM('AVAILABLE', 'UNAVAILABLE') NOT NULL DEFAULT 'AVAILABLE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 4: counters
-- Stores service counters associated with hospital departments.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS counters (
  counter_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  counter_name  VARCHAR(60) NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  status        ENUM('AVAILABLE', 'BUSY', 'INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
  CONSTRAINT uq_counters_name UNIQUE (counter_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 5: staff
-- Links Staff user accounts to their assigned department and counter.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS staff (
  staff_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NOT NULL,
  counter_id    INT UNSIGNED NULL,
  department_id INT UNSIGNED NOT NULL,
  staff_name    VARCHAR(120) NOT NULL,
  phone         VARCHAR(20) NULL,
  status        ENUM('ACTIVE', 'ON_BREAK', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT uq_staff_user UNIQUE (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 6: patients
-- Stores basic patient details provided during token generation (no login).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patients (
  patient_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_name  VARCHAR(120) NOT NULL,
  mobile_number VARCHAR(15) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_patients_name_nonempty CHECK (CHAR_LENGTH(TRIM(patient_name)) > 0),
  CONSTRAINT chk_patients_mobile_len CHECK (CHAR_LENGTH(TRIM(mobile_number)) >= 7)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 7: tokens
-- Core queue token table.
-- Rules enforced at database level:
--   1. Token status restricted to WAITING, SERVING, COMPLETED, SKIPPED.
--   2. Unique token_number per (department_id, token_date).
--   3. At most ONE active SERVING token per counter_id via stored generated
--      column + UNIQUE constraint (NULLs are ignored by MySQL UNIQUE indexes).
--   4. completed_at cannot precede called_at when both are populated.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tokens (
  token_id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id                INT UNSIGNED NOT NULL,
  department_id             INT UNSIGNED NOT NULL,
  doctor_id                 INT UNSIGNED NULL,
  counter_id                INT UNSIGNED NULL,
  token_number              VARCHAR(20) NOT NULL COMMENT 'Human-readable token code, e.g. GC-101',
  appointment_type          ENUM('WALK_IN', 'FOLLOW_UP', 'SENIOR_CITIZEN', 'EMERGENCY')
                              NOT NULL DEFAULT 'WALK_IN',
  queue_position            INT UNSIGNED NOT NULL DEFAULT 1,
  estimated_waiting_time    INT UNSIGNED NOT NULL DEFAULT 10
                              COMMENT 'Estimated wait time in minutes',
  token_status              ENUM('WAITING', 'SERVING', 'COMPLETED', 'SKIPPED')
                              NOT NULL DEFAULT 'WAITING',
  token_date                DATE NOT NULL,
  created_at                TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  called_at                 DATETIME NULL,
  completed_at              DATETIME NULL,
  -- Generated column enforces max 1 active SERVING token per counter
  active_serving_counter_id INT UNSIGNED
                              GENERATED ALWAYS AS (
                                CASE WHEN token_status = 'SERVING' THEN counter_id ELSE NULL END
                              ) STORED
                              COMMENT 'Non-null only while token_status = SERVING',
  CONSTRAINT uq_tokens_dept_date_num UNIQUE (department_id, token_date, token_number),
  CONSTRAINT uq_one_serving_per_counter UNIQUE (active_serving_counter_id),
  CONSTRAINT chk_tokens_queue_pos CHECK (queue_position >= 1),
  CONSTRAINT chk_tokens_wait_time CHECK (estimated_waiting_time >= 0),
  CONSTRAINT chk_tokens_time_order CHECK (
    completed_at IS NULL OR called_at IS NULL OR completed_at >= called_at
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 8: queue_history
-- Audit trail recorded whenever a token's status changes.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS queue_history (
  history_id      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  token_id        INT UNSIGNED NOT NULL,
  staff_id        INT UNSIGNED NULL COMMENT 'NULL when system-generated at check-in',
  previous_status ENUM('WAITING', 'SERVING', 'COMPLETED', 'SKIPPED') NULL,
  new_status      ENUM('WAITING', 'SERVING', 'COMPLETED', 'SKIPPED') NOT NULL,
  action_time     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 9: token_settings
-- Supports department-specific prefixes and automatic daily token numbering.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS token_settings (
  setting_id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  department_id  INT UNSIGNED NOT NULL,
  token_prefix   VARCHAR(10) NOT NULL,
  current_number INT UNSIGNED NOT NULL DEFAULT 0,
  reset_type     ENUM('DAILY', 'WEEKLY', 'MONTHLY', 'NEVER') NOT NULL DEFAULT 'DAILY',
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                   ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_token_settings_dept UNIQUE (department_id),
  CONSTRAINT uq_token_settings_prefix UNIQUE (token_prefix),
  CONSTRAINT chk_token_settings_prefix_nonempty CHECK (CHAR_LENGTH(TRIM(token_prefix)) >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
