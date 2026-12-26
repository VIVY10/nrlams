const db = require("../config/database");

// temporarily lock account after too many attempts
exports.lock = async (id, attempts, lockedUntil) => {
  const rows = await db.query(
    `UPDATE users
         SET failed_login_attempts = ?,
             locked_until = ?
         WHERE user_id = ?`,
    [attempts, lockedUntil, id],
  );
  return rows;
};

exports.disableLogin = async (id) => {
  const rows = query(
    `UPDATE users
         SET is_locked = ?
         WHERE user_id = ?`,
    [1, id],
  );
  return rows;
};

exports.enableLogin = async (id) => {
  const rows = query(
    `UPDATE users
         SET is_locked = ?
         WHERE user_id = ?`,
    [0, id],
  );

  return rows;
};

// Unlock after account after temporarily lock
exports.unLock = async (id) => {
  const rows = await db.query(
    `UPDATE users
         SET failed_login_attempts = ?,
             locked_until = NULL
         WHERE user_id = ?`,
    [0, id],
  );

  return rows;
};

// Reset login attempts
exports.resetAttempts = async (id) => {
  const rows = db.query(
    `UPDATE users
         SET failed_login_attempts = ?,
             locked_until = NULL,
             last_login = NOW()
         WHERE user_id = ?`,
    [0, id],
  );
  return rows;
};


exports.updateAttempts = async (userId) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE users
          SET failed_login_attempts = COALESCE(failed_login_attempts, 0) + 1
        WHERE user_id = ?`,
      [userId]
    );
    const [rows] = await conn.query(
      `SELECT failed_login_attempts FROM users WHERE user_id = ?`,
      [userId]
    );
    await conn.commit();
    return Number(rows[0].failed_login_attempts);
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};