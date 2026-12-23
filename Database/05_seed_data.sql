-- ============================================================================
-- Smart Queue & Token Management System - Hospital Edition
-- File: 05_seed_data.sql
-- Compatibility: MySQL 8.0 / MySQL Workbench
-- Description: Idempotently inserts fictional demo data respecting all foreign
--              keys, parent-child ordering, and business constraints (at most
--              1 active SERVING token per counter).
--              Uses INSERT IGNORE + explicit primary keys (including
--              queue_history.history_id) to prevent duplicate seed records on
--              repeated execution.
-- NOTE: Passwords below are sample BCrypt placeholder strings, NOT real
--       production secrets. Hash real passwords via Spring Security BCrypt.
-- ============================================================================

USE smart_queue_db;

-- ----------------------------------------------------------------------------
-- 1. Departments (8 hospital departments)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO departments (department_id, department_name, description, status) VALUES
  (1, 'General Consultation', 'Primary medical check-ups, fever care, and routine health assessments.', 'ACTIVE'),
  (2, 'Cardiology', 'Heart health evaluations, ECG, blood pressure management, and cardiac care.', 'ACTIVE'),
  (3, 'Orthopaedics', 'Bone, joint, spine care, fracture management, and mobility rehabilitation.', 'ACTIVE'),
  (4, 'Paediatrics', 'Dedicated medical care, growth check-ups, and immunizations for children.', 'ACTIVE'),
  (5, 'Dermatology', 'Diagnosis and treatment for skin, hair, allergy, and nail conditions.', 'ACTIVE'),
  (6, 'Ophthalmology', 'Comprehensive eye exams, vision testing, and cataract screening.', 'ACTIVE'),
  (7, 'Laboratory', 'Accurate blood tests, diagnostic screenings, and clinical lab reports.', 'ACTIVE'),
  (8, 'Pharmacy', 'Quick prescription dispensing, quality medicines, and dosage guidance.', 'ACTIVE');

-- ----------------------------------------------------------------------------
-- 2. Users (1 Admin + 2 Staff — fictional demo accounts)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO users (user_id, name, email, password, role, status) VALUES
  (1, 'Dr. Demo Admin', 'admin@verdantcare.example', '$2a$10$DEMOPLACEHOLDERHASHADMIN00000000000000000000000000000', 'ADMIN', 'ACTIVE'),
  (2, 'Anitha R.', 'staff.general@verdantcare.example', '$2a$10$DEMOPLACEHOLDERHASHSTAFF00000000000000000000000000000', 'STAFF', 'ACTIVE'),
  (3, 'Karthik V.', 'staff.cardio@verdantcare.example', '$2a$10$DEMOPLACEHOLDERHASHSTAFF00000000000000000000000000001', 'STAFF', 'ACTIVE');

-- ----------------------------------------------------------------------------
-- 3. Doctors (3 sample doctors)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO doctors (doctor_id, doctor_name, department_id, specialization, phone, status) VALUES
  (1, 'Dr. Kavitha Sundaram', 1, 'General Medicine (MD)', '9000000101', 'AVAILABLE'),
  (2, 'Dr. Arun Prakash', 2, 'Interventional Cardiology (DM)', '9000000102', 'AVAILABLE'),
  (3, 'Dr. Manoj Kumar', 3, 'Orthopaedic Surgery (MS)', '9000000103', 'AVAILABLE');

-- ----------------------------------------------------------------------------
-- 4. Counters (3 sample counters)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO counters (counter_id, counter_name, department_id, status) VALUES
  (1, 'Counter 1', 1, 'BUSY'),
  (2, 'Counter 2', 2, 'BUSY'),
  (3, 'Counter 3', 3, 'BUSY');

-- ----------------------------------------------------------------------------
-- 5. Staff (2 sample staff members linked to users, counters, and departments)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO staff (staff_id, user_id, counter_id, department_id, staff_name, phone, status) VALUES
  (1, 2, 1, 1, 'Anitha R.', '9000000201', 'ACTIVE'),
  (2, 3, 2, 2, 'Karthik V.', '9000000202', 'ACTIVE');

-- ----------------------------------------------------------------------------
-- 6. Patients (10 fictional patients with placeholder mobile numbers)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO patients (patient_id, patient_name, mobile_number) VALUES
  (1,  'Ramesh Demo',      '9000001001'),
  (2,  'Suresh Demo',      '9000001002'),
  (3,  'Padmavathi Demo',  '9000001003'),
  (4,  'Murugan Demo',     '9000001004'),
  (5,  'Lakshmi Demo',     '9000001005'),
  (6,  'Subramanian Demo', '9000001006'),
  (7,  'Geetha Demo',      '9000001007'),
  (8,  'Prakash Demo',     '9000001008'),
  (9,  'Vasantha Demo',    '9000001009'),
  (10, 'Dinesh Demo',      '9000001010');

-- ----------------------------------------------------------------------------
-- 7. Token Settings (all 8 departments with unique prefixes & daily reset)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO token_settings (setting_id, department_id, token_prefix, current_number, reset_type) VALUES
  (1, 1, 'GC', 104, 'DAILY'),
  (2, 2, 'CA', 203, 'DAILY'),
  (3, 3, 'OR', 302, 'DAILY'),
  (4, 4, 'PD', 0,   'DAILY'),
  (5, 5, 'DM', 0,   'DAILY'),
  (6, 6, 'OP', 0,   'DAILY'),
  (7, 7, 'LB', 0,   'DAILY'),
  (8, 8, 'PH', 0,   'DAILY');

-- ----------------------------------------------------------------------------
-- 8. Tokens (10 sample tokens: WAITING, SERVING, COMPLETED, SKIPPED)
-- Constraint check: Only ONE SERVING token per counter (Counter 1, 2, 3).
-- ----------------------------------------------------------------------------
SET @today := CURDATE();

INSERT IGNORE INTO tokens (
  token_id, patient_id, department_id, doctor_id, counter_id,
  token_number, appointment_type, queue_position, estimated_waiting_time,
  token_status, token_date, created_at, called_at, completed_at
) VALUES
  -- General Consultation (Counter 1)
  (1,  1, 1, 1, 1, 'GC-100', 'WALK_IN',        1, 0,  'COMPLETED', @today, CONCAT(@today, ' 08:50:00'), CONCAT(@today, ' 08:52:00'), CONCAT(@today, ' 09:05:00')),
  (2,  2, 1, 1, 1, 'GC-101', 'WALK_IN',        1, 0,  'SERVING',   @today, CONCAT(@today, ' 09:00:00'), CONCAT(@today, ' 09:06:00'), NULL),
  (3,  3, 1, 1, 1, 'GC-102', 'SENIOR_CITIZEN', 1, 10, 'WAITING',   @today, CONCAT(@today, ' 09:08:00'), NULL, NULL),
  (4,  4, 1, 1, 1, 'GC-103', 'FOLLOW_UP',      2, 20, 'WAITING',   @today, CONCAT(@today, ' 09:12:00'), NULL, NULL),
  (5,  5, 1, 1, 1, 'GC-104', 'WALK_IN',        1, 0,  'SKIPPED',   @today, CONCAT(@today, ' 08:55:00'), CONCAT(@today, ' 09:02:00'), CONCAT(@today, ' 09:04:00')),

  -- Cardiology (Counter 2)
  (6,  6, 2, 2, 2, 'CA-201', 'SENIOR_CITIZEN', 1, 0,  'SERVING',   @today, CONCAT(@today, ' 09:05:00'), CONCAT(@today, ' 09:10:00'), NULL),
  (7,  7, 2, 2, 2, 'CA-202', 'FOLLOW_UP',      1, 15, 'WAITING',   @today, CONCAT(@today, ' 09:15:00'), NULL, NULL),
  (8,  8, 2, 2, 2, 'CA-203', 'WALK_IN',        1, 0,  'COMPLETED', @today, CONCAT(@today, ' 08:40:00'), CONCAT(@today, ' 08:45:00'), CONCAT(@today, ' 09:00:00')),

  -- Orthopaedics (Counter 3)
  (9,  9, 3, 3, 3, 'OR-301', 'SENIOR_CITIZEN', 1, 0,  'SERVING',   @today, CONCAT(@today, ' 09:10:00'), CONCAT(@today, ' 09:14:00'), NULL),
  (10, 10, 3, 3, 3, 'OR-302', 'WALK_IN',       1, 14, 'WAITING',   @today, CONCAT(@today, ' 09:20:00'), NULL, NULL);

-- ----------------------------------------------------------------------------
-- 9. Queue History (status transition audit log with explicit IDs for idempotency)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO queue_history (history_id, token_id, staff_id, previous_status, new_status, action_time) VALUES
  -- GC-100: WAITING -> SERVING -> COMPLETED
  (1,  1,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 08:50:00')),
  (2,  1,  1,    'WAITING', 'SERVING',   CONCAT(@today, ' 08:52:00')),
  (3,  1,  1,    'SERVING', 'COMPLETED', CONCAT(@today, ' 09:05:00')),

  -- GC-101: WAITING -> SERVING
  (4,  2,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:00:00')),
  (5,  2,  1,    'WAITING', 'SERVING',   CONCAT(@today, ' 09:06:00')),

  -- GC-102, GC-103: WAITING
  (6,  3,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:08:00')),
  (7,  4,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:12:00')),

  -- GC-104: WAITING -> SERVING -> SKIPPED
  (8,  5,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 08:55:00')),
  (9,  5,  1,    'WAITING', 'SERVING',   CONCAT(@today, ' 09:02:00')),
  (10, 5,  1,    'SERVING', 'SKIPPED',   CONCAT(@today, ' 09:04:00')),

  -- CA-201: WAITING -> SERVING
  (11, 6,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:05:00')),
  (12, 6,  2,    'WAITING', 'SERVING',   CONCAT(@today, ' 09:10:00')),

  -- CA-202: WAITING
  (13, 7,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:15:00')),

  -- CA-203: WAITING -> SERVING -> COMPLETED
  (14, 8,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 08:40:00')),
  (15, 8,  2,    'WAITING', 'SERVING',   CONCAT(@today, ' 08:45:00')),
  (16, 8,  2,    'SERVING', 'COMPLETED', CONCAT(@today, ' 09:00:00')),

  -- OR-301: WAITING -> SERVING
  (17, 9,  NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:10:00')),
  (18, 9,  NULL, 'WAITING', 'SERVING',   CONCAT(@today, ' 09:14:00')),

  -- OR-302: WAITING
  (19, 10, NULL, NULL,      'WAITING',   CONCAT(@today, ' 09:20:00'));
