const mysql = require("mysql2/promise");
const connectionOptions = require("./dbOptions");

const NAME = "reading_levels_tracker_test";

const pool = mysql.createPool({
  ...connectionOptions,
  database: NAME,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  timezone: "Z",
  charset: "utf8mb4",
});

const query = async (sql, params = []) => (await pool.query(sql, params))[0]; // parameterised (values escaped by the driver)
const one = async (sql, params) => (await query(sql, params))[0];
async function tx(fn) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const r = await fn(c);
    await c.commit();
    return r;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}

// Short helpers for the repeated parts of the schema
const table = (name, body, collate = "unicode_ci") =>
  `CREATE TABLE IF NOT EXISTS ${name}(${body}) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_${collate}`;
const ID = "INT AUTO_INCREMENT PRIMARY KEY";
const BIGID = "BIGINT AUTO_INCREMENT PRIMARY KEY";
const STATUS = "status ENUM('active','inactive') DEFAULT 'active'";
const CREATED = "created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP";
const COUNT = "INT UNSIGNED NOT NULL DEFAULT 0";

// Ordered so that every referenced table is created first
const SCHEMA = [
  table("academic_years", `academic_year_id ${ID}, year_name VARCHAR(30) NOT NULL UNIQUE, start_date DATE NOT NULL, end_date DATE NOT NULL,
    status ENUM('upcoming','active','closed') DEFAULT 'upcoming'`, "general_ci"),
  table("role_categories", `category_id ${ID}, category_name VARCHAR(50) NOT NULL`, "general_ci"),
  table("roles", `role_id ${ID}, role_name VARCHAR(100) NOT NULL UNIQUE, category_id INT NULL,
    FOREIGN KEY(category_id) REFERENCES role_categories(category_id)`, "general_ci"),
  table("provinces", `province_id ${ID}, province_name VARCHAR(100) NOT NULL, province_code VARCHAR(20) NOT NULL UNIQUE, ${STATUS}, ${CREATED}`),
  table("districts", `district_id ${ID}, province_id INT NOT NULL, district_name VARCHAR(100) NOT NULL, district_code VARCHAR(20) NOT NULL,
    education_office_address TEXT NULL, contact_number VARCHAR(20) NULL, ${STATUS}, ${CREATED},
    UNIQUE KEY uq_district_code(province_id,district_code), UNIQUE KEY uq_district_province(district_id,province_id),
    FOREIGN KEY(province_id) REFERENCES provinces(province_id) ON UPDATE CASCADE`),
  table("zones", `zone_id ${ID}, zone_name VARCHAR(100) NOT NULL, district_id INT NOT NULL, KEY(district_id)`, "general_ci"),
  table("schools", `school_id ${ID}, district_id INT NOT NULL, zone_id INT NULL, school_name VARCHAR(150) NOT NULL,
    school_code VARCHAR(30) NOT NULL UNIQUE, address VARCHAR(255) NULL, phone VARCHAR(30) NULL, email VARCHAR(150) NULL, ${STATUS}, ${CREATED},
    UNIQUE KEY uq_school_district(school_id,district_id), KEY(zone_id),
    FOREIGN KEY(district_id) REFERENCES districts(district_id) ON UPDATE CASCADE`),
  table("users", `user_id ${ID}, fname VARCHAR(50) NOT NULL, lname VARCHAR(50) NOT NULL, gender CHAR(1) NOT NULL,
    username VARCHAR(80) NOT NULL UNIQUE, email VARCHAR(100) NULL UNIQUE, password VARCHAR(255) NOT NULL, role_id INT NOT NULL,
    province_id INT NULL, district_id INT NULL, zone_id INT NULL, school_id INT NULL,
    status ENUM('active','inactive','locked') DEFAULT 'active', is_locked TINYINT(1) DEFAULT 0, failed_login_attempts INT DEFAULT 0,
    locked_until DATETIME NULL, last_login DATETIME NULL, time_created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, KEY(role_id),
    FOREIGN KEY(province_id) REFERENCES provinces(province_id), FOREIGN KEY(district_id) REFERENCES districts(district_id),
    FOREIGN KEY(school_id) REFERENCES schools(school_id)`),
  table("school_admins", `school_id INT NOT NULL PRIMARY KEY, user_id INT NOT NULL UNIQUE,
    FOREIGN KEY(school_id) REFERENCES schools(school_id) ON DELETE CASCADE,
    FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE`, "general_ci"),
  table("grade_levels", `grade_id ${ID}, grade_name VARCHAR(50) NOT NULL UNIQUE, grade_order INT NOT NULL UNIQUE, ${STATUS}`),
  table("reading_levels", `reading_level_id ${ID}, level_name VARCHAR(50) NOT NULL UNIQUE, level_code VARCHAR(20) NOT NULL UNIQUE,
    colour_code VARCHAR(20) NOT NULL, display_order INT NOT NULL UNIQUE, ${STATUS}`),
  table("school_classes", `class_id ${ID}, school_id INT NOT NULL, grade_id INT NOT NULL, academic_year_id INT NOT NULL,
    class_name VARCHAR(80) NOT NULL, ${STATUS},
    UNIQUE KEY uq_class_year(school_id,grade_id,academic_year_id,class_name), UNIQUE KEY uq_class_school(class_id,school_id),
    FOREIGN KEY(school_id) REFERENCES schools(school_id), FOREIGN KEY(grade_id) REFERENCES grade_levels(grade_id),
    FOREIGN KEY(academic_year_id) REFERENCES academic_years(academic_year_id)`),
  table("teachers", `teacher_id ${ID}, user_id INT NOT NULL UNIQUE, school_id INT NOT NULL, employee_no VARCHAR(50) NULL UNIQUE,
    gender ENUM('male','female','other') NULL, phone VARCHAR(30) NULL,
    employment_status ENUM('active','on_leave','inactive') DEFAULT 'active', ${CREATED},
    FOREIGN KEY(school_id) REFERENCES schools(school_id), FOREIGN KEY(user_id) REFERENCES users(user_id)`),
  table("class_teacher_assignments", `assignment_id ${ID}, class_id INT NOT NULL, teacher_id INT NOT NULL, start_date DATE NOT NULL,
    end_date DATE NULL, status ENUM('active','ended') DEFAULT 'active', KEY(class_id,teacher_id),
    FOREIGN KEY(class_id) REFERENCES school_classes(class_id), FOREIGN KEY(teacher_id) REFERENCES teachers(teacher_id)`),
  table("assessment_periods", `assessment_period_id ${ID}, academic_year_id INT NOT NULL, period_name VARCHAR(120) NOT NULL,
    description TEXT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL, submission_deadline DATETIME NOT NULL,
    status ENUM('draft','scheduled','open','closed','archived') DEFAULT 'draft', created_by INT NOT NULL, ${CREATED},
    UNIQUE KEY uq_period_year(assessment_period_id,academic_year_id), KEY(status), KEY(start_date,end_date),
    FOREIGN KEY(created_by) REFERENCES users(user_id), FOREIGN KEY(academic_year_id) REFERENCES academic_years(academic_year_id)`, "general_ci"),
  table("reading_assessments", `assessment_id ${BIGID}, school_id INT NOT NULL, class_id INT NOT NULL,
    assessment_period_id INT NOT NULL, academic_year_id INT NOT NULL, enrolment ${COUNT}, number_present ${COUNT},
    number_absent ${COUNT}, number_assessed ${COUNT}, remarks TEXT NULL,
    status ENUM('draft','submitted','returned','school_approved','district_verified','reopened') DEFAULT 'draft',
    submitted_by INT NULL, submitted_at DATETIME NULL, school_approved_by INT NULL, school_approved_at DATETIME NULL,
    district_verified_by INT NULL, district_verified_at DATETIME NULL, ${CREATED},
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_class_assessment(class_id,assessment_period_id), KEY(school_id,assessment_period_id), KEY(status),
    FOREIGN KEY(class_id,school_id) REFERENCES school_classes(class_id,school_id),
    FOREIGN KEY(assessment_period_id,academic_year_id) REFERENCES assessment_periods(assessment_period_id,academic_year_id),
    FOREIGN KEY(submitted_by) REFERENCES users(user_id), FOREIGN KEY(school_approved_by) REFERENCES users(user_id),
    FOREIGN KEY(district_verified_by) REFERENCES users(user_id)`, "general_ci"),
  table("reading_level_results", `result_id ${BIGID}, assessment_id BIGINT NOT NULL, reading_level_id INT NOT NULL, pupil_count ${COUNT},
    UNIQUE KEY uq_assessment_level(assessment_id,reading_level_id),
    FOREIGN KEY(assessment_id) REFERENCES reading_assessments(assessment_id) ON DELETE CASCADE,
    FOREIGN KEY(reading_level_id) REFERENCES reading_levels(reading_level_id)`, "general_ci"),
  table("assessment_workflow_actions", `action_id ${BIGID}, assessment_id BIGINT NOT NULL, user_id INT NOT NULL,
    action_type ENUM('submitted','approved','returned','verified','reopened','edited') NOT NULL,
    previous_status VARCHAR(40) NULL, new_status VARCHAR(40) NULL, comments TEXT NULL,
    action_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(assessment_id) REFERENCES reading_assessments(assessment_id), FOREIGN KEY(user_id) REFERENCES users(user_id)`),
  table("district_consolidations", `consolidation_id ${BIGID}, district_id INT NOT NULL, assessment_period_id INT NOT NULL,
    revision_no INT UNSIGNED DEFAULT 1, status ENUM('draft','submitted','returned','accepted') DEFAULT 'draft',
    total_schools INT UNSIGNED DEFAULT 0, submitted_schools INT UNSIGNED DEFAULT 0, prepared_by INT NOT NULL,
    prepared_at DATETIME DEFAULT CURRENT_TIMESTAMP, submitted_by INT NULL, submitted_at DATETIME NULL,
    UNIQUE KEY uq_district_period_revision(district_id,assessment_period_id,revision_no), KEY(assessment_period_id,status),
    FOREIGN KEY(district_id) REFERENCES districts(district_id),
    FOREIGN KEY(assessment_period_id) REFERENCES assessment_periods(assessment_period_id),
    FOREIGN KEY(prepared_by) REFERENCES users(user_id), FOREIGN KEY(submitted_by) REFERENCES users(user_id)`),
  table("district_consolidation_items", `item_id ${BIGID}, consolidation_id BIGINT NOT NULL, assessment_id BIGINT NOT NULL,
    UNIQUE KEY uq_consolidation_assessment(consolidation_id,assessment_id),
    FOREIGN KEY(consolidation_id) REFERENCES district_consolidations(consolidation_id),
    FOREIGN KEY(assessment_id) REFERENCES reading_assessments(assessment_id)`),
  table("district_consolidation_lines", `line_id ${BIGID}, consolidation_id BIGINT NOT NULL, school_id INT NOT NULL, grade_id INT NOT NULL,
    enrolment ${COUNT}, number_present ${COUNT}, number_absent ${COUNT}, number_assessed ${COUNT},
    green_total ${COUNT}, yellow_total ${COUNT}, red_total ${COUNT},
    UNIQUE KEY uq_consolidation_school_grade(consolidation_id,school_id,grade_id),
    FOREIGN KEY(consolidation_id) REFERENCES district_consolidations(consolidation_id),
    FOREIGN KEY(school_id) REFERENCES schools(school_id), FOREIGN KEY(grade_id) REFERENCES grade_levels(grade_id)`, "general_ci"),
  table("provincial_submissions", `provincial_submission_id ${BIGID}, consolidation_id BIGINT NOT NULL UNIQUE, received_by INT NULL,
    status ENUM('submitted','under_review','accepted','returned') DEFAULT 'submitted', comments TEXT NULL,
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, reviewed_at DATETIME NULL,
    FOREIGN KEY(consolidation_id) REFERENCES district_consolidations(consolidation_id),
    FOREIGN KEY(received_by) REFERENCES users(user_id)`),
  table("learners", `id ${ID}, school_id INT NOT NULL, first_name VARCHAR(60) NOT NULL, last_name VARCHAR(60) NOT NULL,
    gender ENUM('F','M') NOT NULL, grade TINYINT NOT NULL, active TINYINT DEFAULT 1, ${CREATED}, KEY(school_id)`),
  table("assessments", `id ${ID}, learner_id INT NOT NULL, school_id INT NOT NULL, year SMALLINT NOT NULL, term TINYINT NOT NULL,
    period VARCHAR(10) NOT NULL, level TINYINT NOT NULL, recorded_by INT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_assess(learner_id,year,term,period), KEY(school_id,year,term,period)`),
  table("district_aggregates", `id ${ID}, district_id INT NOT NULL, year SMALLINT, term TINYINT, period VARCHAR(10), data MEDIUMTEXT NOT NULL,
    submitted_by INT NULL, submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY uq_agg(district_id,year,term,period)`),
  table("interventions", `id ${ID}, district_id INT NOT NULL, school_id INT NOT NULL, year SMALLINT, term TINYINT, period VARCHAR(10),
    benchmark_pct INT, action VARCHAR(500), status VARCHAR(20) DEFAULT 'recommended',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, UNIQUE KEY uq_int(school_id,year,term,period)`),
  table("login_attempts", `id ${ID}, email VARCHAR(255) NOT NULL, ip_address VARCHAR(45) NOT NULL, attempts INT NOT NULL DEFAULT 1,
    last_attempt DATETIME NOT NULL, UNIQUE KEY unique_attempt(email,ip_address)`, "general_ci"),
  table("audit_logs", `audit_id ${BIGID}, user_id INT NULL, action VARCHAR(100) NOT NULL, table_name VARCHAR(100) NULL, record_id BIGINT NULL,
    old_values LONGTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL CHECK (json_valid(old_values)),
    new_values LONGTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL CHECK (json_valid(new_values)),
    ip_address VARCHAR(45) NULL, ${CREATED}, KEY(table_name,record_id), KEY(created_at),
    FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE SET NULL`),
  table("sessions", `session_id VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL PRIMARY KEY,
    expires INT UNSIGNED NOT NULL, data MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL`),
  table("system_logs", `id ${ID}, category VARCHAR(20) NOT NULL, action VARCHAR(80) NOT NULL, user_id INT NULL, email VARCHAR(190) NULL,
    ip VARCHAR(64), user_agent VARCHAR(200), details VARCHAR(500), ${CREATED}, KEY(category), KEY(created_at)`),
];

// [table, columns, rows], in dependency order
const SEED = [
  ["role_categories", "category_id,category_name", [[1, "SYSTEM"], [2, "PROVINCIAL"], [3, "DISTRICT"], [4, "SCHOOL"]]],
  ["roles", "role_id,role_name,category_id", [
    [7, "super_admin", 1], [8, "PRCC", 2], [9, "DRCC", 3], [10, "School Admin", 4], [11, "school", 4], [12, "DESO", 3],
    [13, "ESO GI", 3], [14, "ESO ODL", 3], [15, "PESO", 2], [16, "SESO", 2], [17, "HOD", 4],
  ]]
];

// Loads the data once, into an empty database only; all of it or none of it
async function seed() {
  await tx(async (c) => {
    const [[{ n }]] = await c.query("SELECT COUNT(*) AS n FROM role_categories");
    if (n > 0) return;

    const [[{ zone }]] = await c.query("SELECT @@session.time_zone AS zone");
    await c.query("SET time_zone = '+00:00'"); // the dump's timestamps are UTC
    try {
      for (const [name, columns, rows] of SEED) {
        await c.query(`INSERT INTO ${name} (${columns}) VALUES ?`, [rows]);
      }
    } finally {
      await c.query("SET time_zone = ?", [zone]);
    }
  });
}

async function init() {
  const c = await mysql.createConnection(connectionOptions);
  await c.query(
    `CREATE DATABASE IF NOT EXISTS \`${NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await c.end();
  for (const s of SCHEMA) await query(s);
  await seed();
}

module.exports = { pool, query, one, tx, init };