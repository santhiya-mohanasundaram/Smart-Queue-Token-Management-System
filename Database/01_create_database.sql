-- ============================================================================
-- Smart Queue & Token Management System - Hospital Edition
-- File: 01_create_database.sql
-- Compatibility: MySQL 8.0 / MySQL Workbench
-- Description: Safely initializes the smart_queue_db schema with utf8mb4
--              encoding (supporting English and Tamil text) and verifies
--              the active database configuration.
-- ============================================================================

-- Ensure client connection uses full 4-byte UTF-8 (including Tamil characters)
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create the database safely if it does not already exist
CREATE DATABASE IF NOT EXISTS smart_queue_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Select the database for subsequent scripts
USE smart_queue_db;

-- Confirm active database, character set, and collation
SELECT
  DATABASE()                  AS active_database,
  @@character_set_database    AS db_charset,
  @@collation_database        AS db_collation;
