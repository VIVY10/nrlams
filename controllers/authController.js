const express = require('express');
const axios = require('axios');
const passport = require('passport');
const { matchedData } = require('express-validator');
const User = require('../models/userModel');
// const { comparePasswords, hashPassword } = require('../utils/passWordUtils');
const db = require('../config/database');

async function recordFailedAttempt(email, ip) {
  await db.execute(
    `
    INSERT INTO login_attempts (email, ip_address, attempts, last_attempt)
    VALUES (?, ?, 1, NOW())
    ON DUPLICATE KEY UPDATE
      attempts = attempts + 1,
      last_attempt = NOW()
    `,
    [email, ip]
  );
}

async function resetAttempts(email, ip) {
  await db.execute(
    'DELETE FROM login_attempts WHERE email = ? AND ip_address = ?',
    [email, ip]
  );
}

exports.showLogin = async(req, res) => {
  if (req.isAuthenticated?.()) {
    if (['admin', 'teacher'].includes(req.user?.usertype)) {
      return res.redirect('/dashboard');
    }

    return req.logout(() => res.render('./auth/login'));
  }

  res.render('./auth/login', {title: "MOE"});
}


exports.logout = async(req, res) => {
  req.logout(error => {
    if (error) {
      return res.status(500).send('Unable to logout.');
    }

    req.session.destroy(sessionError => {
      if (sessionError) {
        return res.status(500).send('Unable to logout.');
      }

      res.redirect('/');
    });
  });
}