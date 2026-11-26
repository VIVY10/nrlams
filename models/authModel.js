const db = require("../config/database");

exports.updateAttempts = async(id, attempts) => {
  const rows = await db.query(
    `UPDATE users
         SET failed_login_attempts = ?
         WHERE user_id = ?`,
    [attempts, id],
  );

  return rows;
};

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
