// services/authService.js
const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const authModel = require("../models/authModel");
const {comparePasswords} = require("../utils/passWordUtils")

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 3;

// hashed random string used to equalize timing
const DUMMY_HASH = bcrypt.hashSync(require('crypto').randomBytes(32).toString('hex'), 10)

const normalizeUsername = (u) => String(u || "").trim().toLowerCase();

const stripSensitive = (user) => {
  if (!user) return user;
  const {
    password,
    failed_login_attempts,
    locked_until,
    ...safe
  } = user;
  return safe;
};

const formatLockTime = (date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

/**
 * Attempt a login.
 * Returns:
 *   { ok: true,  user }                          on success
 *   { ok: false, message, reason, attemptsLeft } on failure
 */
async function attemptLogin({ req, username, password }) {
  const normalized = normalizeUsername(username);
  const rawPassword = String(password || "");

  // 0. Empty password: still run a dummy compare to keep timing flat
  if (!rawPassword) {
    await comparePasswords("x", DUMMY_HASH);
    return {
      ok: false,
      message: "Invalid username or password.",
      reason: "empty_password",
    };
  }

  // 1. Lookup
  const rows = await userModel.findByUsername(normalized);

  if (!rows || rows.length === 0) {
    // Timing-safe: do a dummy compare so "not found" isn't faster
    await comparePasswords(rawPassword, DUMMY_HASH);
    return {
      ok: false,
      message: "Invalid username or password.",
      reason: "no_user",
    };
  }

  const user = rows[0];

  // 2. Account status
  if (user.status !== "active") {
    return {
      ok: false,
      message: "Your account is not active. Contact the administrator.",
      reason: "inactive",
    };
  }

  // 3. Administrative lock
  if (Number(user.is_locked) === 1) {
    return {
      ok: false,
      message: "Login access has been disabled. Contact the administrator.",
      reason: "admin_locked",
    };
  }

  // 4. Temporary lock — track a local base so a reset is reflected below
  let baseAttempts = Number(user.failed_login_attempts || 0);

  if (user.locked_until) {
    const lockUntil = new Date(user.locked_until);

    if (Number.isNaN(lockUntil.getTime())) {
      // Corrupt timestamp: log it, then treat as expired and clear
      console.warn(
        `[auth] invalid locked_until for user ${user.user_id}:`,
        user.locked_until
      );
      await authModel.resetAttempts(user.user_id);
      baseAttempts = 0;
    } else if (lockUntil.getTime() > Date.now()) {
      return {
        ok: false,
        message: `Account temporarily locked until ${formatLockTime(lockUntil)}.`,
        reason: "temp_locked",
      };
    } else {
      // Expired lock: clear attempts and reflect the reset locally
      await authModel.resetAttempts(user.user_id);
      baseAttempts = 0;
    }
  }

  // 5a. No password on record (OAuth-only, migration bug, etc.)
  if (!user.password) {
    await comparePasswords(rawPassword, DUMMY_HASH);
    return {
      ok: false,
      message: "Invalid username or password.",
      reason: "no_password",
    };
  }

  // 5b. Password verification
  const valid = await comparePasswords(rawPassword, user.password);

  if (!valid) {
    // Atomic increment — see authModel.recordFailedAttempt below
    const newAttempts = await authModel.updateAttempts(user.user_id);

    if (newAttempts >= MAX_ATTEMPTS) {
      const lockTime = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      await authModel.lock(user.user_id, newAttempts, lockTime);
      return {
        ok: false,
        message: `Too many failed attempts. Account locked for ${LOCK_MINUTES} minutes.`,
        reason: "just_locked",
        attemptsLeft: 0,
      };
    }

    const attemptsLeft = Math.max(0, MAX_ATTEMPTS - newAttempts);

    return {
      ok: false,
      message: `Incorrect username or password. ${attemptsLeft} attempts remaining.`,
      reason: "bad_password",
      attemptsLeft,
    };
  }

  // 6. Success — clear attempts AND any stale lock timestamp
  await authModel.resetAttempts(user.user_id);

  return { ok: true, user: stripSensitive(user) };
}

module.exports = {
  attemptLogin,
  stripSensitive,
  MAX_ATTEMPTS,
  LOCK_MINUTES,
};