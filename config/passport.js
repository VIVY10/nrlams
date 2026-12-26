// config/passport.js
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

const userModel = require("../models/userModel");
const { attemptLogin, stripSensitive } = require("../services/authService");


passport.use(
  "user",
  new LocalStrategy(
    {
      usernameField: "username",
      passwordField: "password",
      passReqToCallback: true,
    },
    async (req, username, password, done) => {
      try {
        const result = await attemptLogin({ req, username, password });

        if (!result.ok) {
          return done(null, false, { message: result.message });
        }

        return done(null, result.user);
      } catch (error) {
        console.error("Passport authentication error:", error);
        return done(error);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.user_id);
});

passport.deserializeUser(async (userId, done) => {
  try {
    const user = await userModel.getUserById(userId);

    if (!user) {
      return done(null, false);
    }

    if (user.status !== "active" || Number(user.is_locked) === 1) {
      console.warn(
        `[auth] session invalidated for user ${userId} ` +
          `(status=${user.status}, is_locked=${user.is_locked})`
      );
      return done(null, false);
    }

    // Never leak password hash / lock fields into req.user
    return done(null, stripSensitive(user));
  } catch (error) {
    return done(error);
  }
});

module.exports = passport;