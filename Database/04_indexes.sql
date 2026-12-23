-- ============================================================================
-- Smart Queue & Token Management System - Hospital Edition
-- File: 04_indexes.sql
-- Compatibility: MySQL 8.0 / MySQL Workbench
-- Description: Idempotently adds all 10 performance indexes for token lookup,
--              queue ordering, dashboard reporting, and patient searches.
--              Checks information_schema.STATISTICS to prevent ERROR 1061
--              (duplicate index name) when re-executed.
-- ============================================================================

USE smart_queue_db;

DROP PROCEDURE IF EXISTS create_index_if_missing;

DELIMITER $$
CREATE PROCEDURE create_index_if_missing(
  IN p_table_name VARCHAR(64),
  IN p_index_name VARCHAR(64),
  IN p_columns    TEXT
)
BEGIN
  DECLARE v_exists INT DEFAULT 0;

  SELECT COUNT(*) INTO v_exists
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME   = p_table_name
    AND INDEX_NAME   = p_index_name;

  IF v_exists = 0 THEN
    SET @ddl = CONCAT(
      'CREATE INDEX `', p_index_name, '` ON `', p_table_name, '` (', p_columns, ')'
    );
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

-- Fast patient lookup by mobile number (used during check-in / repeat visits)
CALL create_index_if_missing('patients', 'idx_patients_mobile', 'mobile_number');

-- Fast doctor filtering by department and availability
CALL create_index_if_missing('doctors', 'idx_doctors_dept_status', 'department_id, status');

-- Fast counter filtering by department and availability
CALL create_index_if_missing('counters', 'idx_counters_dept_status', 'department_id, status');

-- Fast staff filtering by department
CALL create_index_if_missing('staff', 'idx_staff_dept_status', 'department_id, status');

-- Fast live queue fetching: department + date + status + position order
CALL create_index_if_missing('tokens', 'idx_tokens_queue_lookup', 'department_id, token_date, token_status, queue_position');

-- Fast public token search by token number
CALL create_index_if_missing('tokens', 'idx_tokens_number_date', 'token_number, token_date');

-- Fast counter queue dashboard queries
CALL create_index_if_missing('tokens', 'idx_tokens_counter_status_date', 'counter_id, token_status, token_date');

-- Fast patient token history lookup
CALL create_index_if_missing('tokens', 'idx_tokens_patient_date', 'patient_id, token_date');

-- Fast audit trail retrieval per token ordered by action time
CALL create_index_if_missing('queue_history', 'idx_queue_history_token_time', 'token_id, action_time');

-- Fast staff activity report queries
CALL create_index_if_missing('queue_history', 'idx_queue_history_staff_time', 'staff_id, action_time');

-- Clean up temporary helper procedure
DROP PROCEDURE IF EXISTS create_index_if_missing;
