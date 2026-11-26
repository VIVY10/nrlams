const db = require("../config/dbConfig");
const bcrypt = require("bcryptjs");

const userModel = require("../models/userModel");
const resetTokenModel = require("../models/resetTokenModel");
const { generateToken } = require("../utils/token");
const { sendResetEmail } = require("../utils/mailer");


// GET forgot password form
exports.renderForgotPassword = (req, res) => {
  res.render("forgotPassword/forgotPassword");
};

//POST forgot password
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  let connection;

  try {
    const user = await userModel.getUserByEmail(email);
    if (user.length === 0) {
      return res.status(204).send();
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    await resetTokenModel.invalidateAllForEmail(connection, email);

    const token = generateToken();
    const expiration = new Date(Date.now() + 60 * 60 * 1000);

    await resetTokenModel.create(connection, email, token, expiration);

    await connection.commit();

    const resetLink = `https://${process.env.DOMAIN}/api/passwords/resetPassword?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
    await sendResetEmail(email, resetLink);

    res.json({ status: "ok" });

  } catch (err) {
    if (connection) await connection.rollback();
    res.status(500).json({ status: "error" });

  } finally {
    if (connection) connection.release();
  }
};

// GET reset password form
exports.renderResetPassword = async (req, res, next) => {
  const { email, token } = req.query;
  let connection;

  try {
    connection = await db.getConnection();
    await resetTokenModel.deleteExpired(connection);

    const records = await resetTokenModel.findValid(connection, email, token);

    if (records.length === 0) {
      return res.render("forgotPassword/resetPassword", {
        message: "Token is invalid or expired.",
        showForm: false
      });
    }

    res.render("forgotPassword/resetPassword", {
      showForm: true,
      record: records[0]
    });

  } catch (err) {
    next(err);

  } finally {
    if (connection) connection.release();
  }
};

// POST reset password
exports.resetPassword = async (req, res, next) => {
  const { email, token, password1, password2 } = req.body;

  if (!email || !token || !password1 || !password2) {
    return res.status(400).render("response/response", {
      message: "All fields are required."
    });
  }

  if (password1 !== password2) {
    return res.status(400).render("response/response", {
      message: "Passwords do not match. Please try again."
    });
  }


  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const tokens = await resetTokenModel.findValid(connection, email, token);
    if (tokens.length === 0) {
      await connection.rollback();
      return res.render("response/resetPasswordResponse", {
        message: "Invalid or expired token."
      });
    }

    const hashedPassword = await bcrypt.hash(password1, 10);

    const userResult = await userModel.updatePassword(
      connection,
      email,
      hashedPassword
    );

    if (userResult.affectedRows !== 1) {
      throw new Error("Password update failed");
    }

    await resetTokenModel.markUsedById(connection, tokens[0].id);

    await connection.commit();

    res.render("response/resetPasswordResponse", {
      message: "Password reset successfully."
    });

  } catch (err) {
    if (connection) await connection.rollback();
    next(err);

  } finally {
    if (connection) connection.release();
  }
};
