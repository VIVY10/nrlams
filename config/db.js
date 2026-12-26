const mysql = require("mysql2/promise");
const connectionOptions = require("./dbOptions");

const NAME = process.env.DB_NAME || "reading_tracker";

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
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS provinces(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE)`,
  `CREATE TABLE IF NOT EXISTS districts(id INT AUTO_INCREMENT PRIMARY KEY, province_id INT NOT NULL, name VARCHAR(120) NOT NULL, UNIQUE KEY uq_district(province_id,name), FOREIGN KEY(province_id) REFERENCES provinces(id))`,
  `CREATE TABLE IF NOT EXISTS schools(id INT AUTO_INCREMENT PRIMARY KEY, district_id INT NOT NULL, name VARCHAR(160) NOT NULL, code VARCHAR(40) NULL, UNIQUE KEY uq_school(district_id,name), FOREIGN KEY(district_id) REFERENCES districts(id))`,
  `CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL,
  role ENUM('super_admin','nrcc','prcc','drcc','school') NOT NULL, province_id INT NULL, district_id INT NULL, school_id INT NULL UNIQUE,
  active TINYINT NOT NULL DEFAULT 1, failed_attempts INT NOT NULL DEFAULT 0, locked_until BIGINT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(province_id) REFERENCES provinces(id), FOREIGN KEY(district_id) REFERENCES districts(id), FOREIGN KEY(school_id) REFERENCES schools(id))`,
  `CREATE TABLE IF NOT EXISTS learners(id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL, first_name VARCHAR(60) NOT NULL, last_name VARCHAR(60) NOT NULL,
  gender ENUM('F','M') NOT NULL, grade TINYINT NOT NULL, active TINYINT DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, KEY(school_id), FOREIGN KEY(school_id) REFERENCES schools(id))`,
  `CREATE TABLE IF NOT EXISTS assessments(id INT AUTO_INCREMENT PRIMARY KEY, learner_id INT NOT NULL, school_id INT NOT NULL, year SMALLINT NOT NULL, term TINYINT NOT NULL, period VARCHAR(10) NOT NULL,
  level TINYINT NOT NULL, recorded_by INT NULL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_assess(learner_id,year,term,period), KEY(school_id,year,term,period), FOREIGN KEY(learner_id) REFERENCES learners(id), FOREIGN KEY(school_id) REFERENCES schools(id))`,
  `CREATE TABLE IF NOT EXISTS district_aggregates(id INT AUTO_INCREMENT PRIMARY KEY, district_id INT NOT NULL, year SMALLINT, term TINYINT, period VARCHAR(10), data MEDIUMTEXT NOT NULL,
  submitted_by INT NULL, submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY uq_agg(district_id,year,term,period), FOREIGN KEY(district_id) REFERENCES districts(id))`,
  `CREATE TABLE IF NOT EXISTS interventions(id INT AUTO_INCREMENT PRIMARY KEY, district_id INT NOT NULL, school_id INT NOT NULL, year SMALLINT, term TINYINT, period VARCHAR(10),
  benchmark_pct INT, action VARCHAR(500), status VARCHAR(20) DEFAULT 'recommended', updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, UNIQUE KEY uq_int(school_id,year,term,period))`,
  `CREATE TABLE IF NOT EXISTS system_logs(id INT AUTO_INCREMENT PRIMARY KEY, category VARCHAR(20) NOT NULL, action VARCHAR(80) NOT NULL, user_id INT NULL, email VARCHAR(190) NULL,
  ip VARCHAR(64), user_agent VARCHAR(200), details VARCHAR(500), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, KEY(category), KEY(created_at))`,
];

async function init() {
  const c = await mysql.createConnection(connectionOptions);
  await c.query(
    `CREATE DATABASE IF NOT EXISTS \`${NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await c.end();
  for (const s of SCHEMA) await query(s);
}

module.exports = { pool, query, one, tx, init };
