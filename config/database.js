'use strict';
require('dotenv').config();
const mysql = require('mysql2/promise');  // ← Use promise version!
const logger = require("../utils/logger")
const poolConfig = require('./dbOptions')

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;



// Create promise-based pool
const pool = mysql.createPool(poolConfig);

/**
 * Wait until DB is reachable (async version)
 */
async function waitForDb(retries = MAX_RETRIES) {
  if (retries <= 0) {
    logger.log('error', '❌ Could not connect to database after multiple attempts. Continuing without DB.');
    return;
  }

  try {
    const connection = await pool.getConnection();
    logger.log('info', '✅ Database connection successful');
    connection.release();
  } catch (err) {
    logger.log('warn', `⚠️ Database connection failed. Retries left: ${retries - 1}. Error: ${err.code || err.message}`);
    await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
    await waitForDb(retries - 1);
  }
}

// Immediately try connecting (fire-and-forget)
waitForDb().catch(err => {
  logger.error('Unexpected error in waitForDb', err);
});

module.exports = pool;
  