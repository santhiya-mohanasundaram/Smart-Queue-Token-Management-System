-- ============================================================================
-- Smart Queue & Token Management System - Hospital Edition
-- File: 03_foreign_keys.sql
-- Compatibility: MySQL 8.0 / MySQL Workbench
-- Description: Idempotently adds all 12 foreign key constraints with explicit
--              ON DELETE and ON UPDATE rules in parent-child dependency order.
--              Safe to re-run without ERROR 1826 (duplicate constraint name).
-- ============================================================================

USE smart_queue_db;

DROP PROCEDURE IF EXISTS add_fk_if_missing;

DELIMITER $$
CREATE PROCEDURE add_fk_if_missing(
  IN p_table_name      VARCHAR(64),
  IN p_constraint_name VARCHAR(64),
  IN p_fk_definition   TEXT
)
BEGIN
  DECLARE v_exists INT DEFAULT 0;

  SELECT COUNT(*) INTO v_exists
  FROM information_schema.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME        = p_table_name
    AND CONSTRAINT_NAME   = p_constraint_name
    AND CONSTRAINT_TYPE   = 'FOREIGN KEY';

  IF v_exists = 0 THEN
    SET @ddl = CONCAT(
      'ALTER TABLE `', p_table_name, '` ADD CONSTRAINT `', p_constraint_name, '` ',
      p_fk_definition
    );
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

-- 1. Doctors -> Departments
CALL add_fk_if_missing(
  'doctors', 'fk_doctors_department',
  'FOREIGN KEY (department_id) REFERENCES departments (department_id) ON DELETE RESTRICT ON UPDATE CASCADE'
);

-- 2. Counters -> Departments
CALL add_fk_if_missing(
  'counters', 'fk_counters_department',
  'FOREIGN KEY (department_id) REFERENCES departments (department_id) ON DELETE RESTRICT ON UPDATE CASCADE'
);

-- 3. Staff -> Users, Counters, Departments
CALL add_fk_if_missing(
  'staff', 'fk_staff_user',
  'FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE ON UPDATE CASCADE'
);
CALL add_fk_if_missing(
  'staff', 'fk_staff_counter',
  'FOREIGN KEY (counter_id) REFERENCES counters (counter_id) ON DELETE SET NULL ON UPDATE CASCADE'
);
CALL add_fk_if_missing(
  'staff', 'fk_staff_department',
  'FOREIGN KEY (department_id) REFERENCES departments (department_id) ON DELETE RESTRICT ON UPDATE CASCADE'
);

-- 4. Tokens -> Patients, Departments, Doctors, Counters
CALL add_fk_if_missing(
  'tokens', 'fk_tokens_patient',
  'FOREIGN KEY (patient_id) REFERENCES patients (patient_id) ON DELETE RESTRICT ON UPDATE CASCADE'
);
CALL add_fk_if_missing(
  'tokens', 'fk_tokens_department',
  'FOREIGN KEY (department_id) REFERENCES departments (department_id) ON DELETE RESTRICT ON UPDATE CASCADE'
);
CALL add_fk_if_missing(
  'tokens', 'fk_tokens_doctor',
  'FOREIGN KEY (doctor_id) REFERENCES doctors (doctor_id) ON DELETE SET NULL ON UPDATE CASCADE'
);
CALL add_fk_if_missing(
  'tokens', 'fk_tokens_counter',
  'FOREIGN KEY (counter_id) REFERENCES counters (counter_id) ON DELETE SET NULL ON UPDATE CASCADE'
);

-- 5. Queue History -> Tokens, Staff
CALL add_fk_if_missing(
  'queue_history', 'fk_queue_history_token',
  'FOREIGN KEY (token_id) REFERENCES tokens (token_id) ON DELETE CASCADE ON UPDATE CASCADE'
);
CALL add_fk_if_missing(
  'queue_history', 'fk_queue_history_staff',
  'FOREIGN KEY (staff_id) REFERENCES staff (staff_id) ON DELETE SET NULL ON UPDATE CASCADE'
);

-- 6. Token Settings -> Departments
CALL add_fk_if_missing(
  'token_settings', 'fk_token_settings_department',
  'FOREIGN KEY (department_id) REFERENCES departments (department_id) ON DELETE CASCADE ON UPDATE CASCADE'
);
-- Clean up temporary helper procedure
DROP PROCEDURE IF EXISTS add_fk_if_missing;
LTER TABLE doctors
  ADD CONSTRAINT fk_doctors_department
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;

-- Counters -> Departments
ALTER TABLE counters
  ADD CONSTRAINT fk_counters_department
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;

-- Staff -> Users, Counters, Departments
ALTER TABLE staff
  ADD CONSTRAINT fk_staff_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  ADD CONSTRAINT fk_staff_counter
    FOREIGN KEY (counter_id) REFERENCES counters (counter_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  ADD CONSTRAINT fk_staff_department
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;

-- Tokens -> Patients, Departments, Doctors, Counters
ALTER TABLE tokens
  ADD CONSTRAINT fk_tokens_patient
    FOREIGN KEY (patient_id) REFERENCES patients (patient_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  ADD CONSTRAINT fk_tokens_department
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  ADD CONSTRAINT fk_tokens_doctor
    FOREIGN KEY (doctor_id) REFERENCES doctors (doctor_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  ADD CONSTRAINT fk_tokens_counter
    FOREIGN KEY (counter_id) REFERENCES counters (counter_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- Queue History -> Tokens, Staff
ALTER TABLE queue_history
  ADD CONSTRAINT fk_queue_history_token
    FOREIGN KEY (token_id) REFERENCES tokens (token_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  ADD CONSTRAINT fk_queue_history_staff
    FOREIGN KEY (staff_id) REFERENCES staff (staff_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

-- Token Settings -> Departments
ALTER TABLE token_settings
  ADD CONSTRAINT fk_token_settings_department
    FOREIGN KEY (department_id) REFERENCES departments (department_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;
