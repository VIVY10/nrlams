CREATE DATABASE IF NOT EXISTS prlams
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE prlams;

CREATE TABLE provinces (
  province_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  province_name VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE districts (
  district_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  province_id BIGINT UNSIGNED NOT NULL,
  district_name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_district_province FOREIGN KEY (province_id)
    REFERENCES provinces(province_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uq_district_province_name UNIQUE (province_id, district_name)
) ENGINE=InnoDB;

CREATE TABLE schools (
  school_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  district_id BIGINT UNSIGNED NOT NULL,
  school_code VARCHAR(40) NOT NULL UNIQUE,
  school_name VARCHAR(180) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_school_district FOREIGN KEY (district_id)
    REFERENCES districts(district_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_school_district (district_id)
) ENGINE=InnoDB;

CREATE TABLE users (
  user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(180) NOT NULL,
  role ENUM('system_admin','provincial_officer','district_coordinator','headteacher','class_teacher') NOT NULL,
  status ENUM('active','inactive','locked') NOT NULL DEFAULT 'active',
  province_id BIGINT UNSIGNED NULL,
  district_id BIGINT UNSIGNED NULL,
  school_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_province FOREIGN KEY (province_id) REFERENCES provinces(province_id) ON DELETE RESTRICT,
  CONSTRAINT fk_user_district FOREIGN KEY (district_id) REFERENCES districts(district_id) ON DELETE RESTRICT,
  CONSTRAINT fk_user_school FOREIGN KEY (school_id) REFERENCES schools(school_id) ON DELETE RESTRICT,
  INDEX idx_user_scope (role, province_id, district_id, school_id)
) ENGINE=InnoDB;

CREATE TABLE academic_years (
  academic_year_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  year_label VARCHAR(20) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('planned','active','closed') NOT NULL DEFAULT 'planned',
  CHECK (end_date >= start_date)
) ENGINE=InnoDB;

CREATE TABLE assessment_periods (
  assessment_period_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  academic_year_id BIGINT UNSIGNED NOT NULL,
  period_name VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  submission_deadline DATETIME NULL,
  status ENUM('draft','open','closed') NOT NULL DEFAULT 'draft',
  instructions TEXT NULL,
  CONSTRAINT fk_period_year FOREIGN KEY (academic_year_id)
    REFERENCES academic_years(academic_year_id) ON DELETE RESTRICT,
  CONSTRAINT uq_period_name_year UNIQUE (academic_year_id, period_name),
  CHECK (end_date >= start_date),
  INDEX idx_period_status_dates (status, start_date, end_date)
) ENGINE=InnoDB;

CREATE TABLE grade_levels (
  grade_level_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  grade_name VARCHAR(50) NOT NULL UNIQUE,
  sort_order SMALLINT UNSIGNED NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE school_classes (
  class_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  school_id BIGINT UNSIGNED NOT NULL,
  grade_level_id BIGINT UNSIGNED NOT NULL,
  class_name VARCHAR(80) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  CONSTRAINT fk_class_school FOREIGN KEY (school_id) REFERENCES schools(school_id) ON DELETE RESTRICT,
  CONSTRAINT fk_class_grade FOREIGN KEY (grade_level_id) REFERENCES grade_levels(grade_level_id) ON DELETE RESTRICT,
  CONSTRAINT uq_class_school_name UNIQUE (school_id, class_name),
  CONSTRAINT uq_class_school_pair UNIQUE (class_id, school_id)
) ENGINE=InnoDB;

CREATE TABLE class_teacher_assignments (
  assignment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  class_id BIGINT UNSIGNED NOT NULL,
  school_id BIGINT UNSIGNED NOT NULL,
  teacher_user_id BIGINT UNSIGNED NOT NULL,
  academic_year_id BIGINT UNSIGNED NOT NULL,
  assigned_from DATE NOT NULL,
  assigned_to DATE NULL,
  CONSTRAINT fk_assignment_class_school FOREIGN KEY (class_id, school_id)
    REFERENCES school_classes(class_id, school_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assignment_teacher FOREIGN KEY (teacher_user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assignment_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(academic_year_id) ON DELETE RESTRICT,
  CHECK (assigned_to IS NULL OR assigned_to >= assigned_from),
  INDEX idx_assignment_teacher_year (teacher_user_id, academic_year_id)
) ENGINE=InnoDB;

CREATE TABLE reading_levels (
  reading_level_id TINYINT UNSIGNED PRIMARY KEY,
  level_code VARCHAR(20) NOT NULL UNIQUE,
  level_name VARCHAR(50) NOT NULL UNIQUE,
  sort_order TINYINT UNSIGNED NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO reading_levels (reading_level_id, level_code, level_name, sort_order) VALUES
(1, 'GREEN', 'Green', 1),
(2, 'YELLOW', 'Yellow', 2),
(3, 'RED', 'Red', 3);

CREATE TABLE reading_assessments (
  assessment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  school_id BIGINT UNSIGNED NOT NULL,
  class_id BIGINT UNSIGNED NOT NULL,
  assessment_period_id BIGINT UNSIGNED NOT NULL,
  academic_year_id BIGINT UNSIGNED NOT NULL,
  enrolment INT UNSIGNED NOT NULL,
  number_present INT UNSIGNED NOT NULL,
  number_absent INT UNSIGNED NOT NULL,
  number_assessed INT UNSIGNED NOT NULL,
  remarks TEXT NULL,
  status ENUM('draft','submitted','returned','school_approved','district_verified','reopened') NOT NULL DEFAULT 'draft',
  submitted_by BIGINT UNSIGNED NULL,
  submitted_at DATETIME NULL,
  school_approved_by BIGINT UNSIGNED NULL,
  school_approved_at DATETIME NULL,
  district_verified_by BIGINT UNSIGNED NULL,
  district_verified_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_assessment_class_school FOREIGN KEY (class_id, school_id)
    REFERENCES school_classes(class_id, school_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assessment_period FOREIGN KEY (assessment_period_id) REFERENCES assessment_periods(assessment_period_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assessment_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(academic_year_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assessment_submitter FOREIGN KEY (submitted_by) REFERENCES users(user_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assessment_approver FOREIGN KEY (school_approved_by) REFERENCES users(user_id) ON DELETE RESTRICT,
  CONSTRAINT fk_assessment_verifier FOREIGN KEY (district_verified_by) REFERENCES users(user_id) ON DELETE RESTRICT,
  CONSTRAINT uq_assessment_class_period UNIQUE (class_id, assessment_period_id),
  CHECK (enrolment = number_present + number_absent),
  CHECK (number_assessed <= number_present),
  INDEX idx_assessment_school_period_status (school_id, assessment_period_id, status)
) ENGINE=InnoDB;

CREATE TABLE reading_level_results (
  assessment_id BIGINT UNSIGNED NOT NULL,
  reading_level_id TINYINT UNSIGNED NOT NULL,
  pupil_count INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (assessment_id, reading_level_id),
  CONSTRAINT fk_result_assessment FOREIGN KEY (assessment_id) REFERENCES reading_assessments(assessment_id) ON DELETE CASCADE,
  CONSTRAINT fk_result_level FOREIGN KEY (reading_level_id) REFERENCES reading_levels(reading_level_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE assessment_workflow_actions (
  action_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assessment_id BIGINT UNSIGNED NOT NULL,
  actor_user_id BIGINT UNSIGNED NOT NULL,
  action_type ENUM('submit','return','approve_school','verify_district','reopen') NOT NULL,
  comments TEXT NULL,
  acted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_action_assessment FOREIGN KEY (assessment_id) REFERENCES reading_assessments(assessment_id) ON DELETE RESTRICT,
  CONSTRAINT fk_action_actor FOREIGN KEY (actor_user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
  INDEX idx_action_assessment_date (assessment_id, acted_at)
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
  audit_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id BIGINT UNSIGNED NULL,
  details JSON NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  INDEX idx_audit_entity (entity_type, entity_id),
  INDEX idx_audit_created (created_at)
) ENGINE=InnoDB;

-- NOTE: Green + Yellow + Red = number_assessed must be enforced in the
-- assessment service inside a transaction (and again before approval).
-- District and provincial consolidation snapshot tables are intentionally
-- left for the next design stage.
