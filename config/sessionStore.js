
// config/session.js

require("dotenv").config();

const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);

const connectionOptions = require("./dbOptions");

const isProd = process.env.NODE_ENV === "production";

// Never use a fallback secret in production
if (isProd && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be configured in production.");
}

// Session store configuration
const storeOptions = {
  ...connectionOptions,

  clearExpired: true,
  checkExpirationInterval: 900000, // 15 minutes
  expiration: 20 * 60 * 1000, // 20 minutes

  createDatabaseTable: true,

  schema: {
    tableName: "sessions",
    columnNames: {
      session_id: "session_id",
      expires: "expires",
      data: "data"
    }
  }
};

// Initialize MySQL session store
const sessionStore = new MySQLStore(storeOptions);

// Session configuration
const sessionConfig = {
  name: "sessionId",

  secret: process.env.SESSION_SECRET || "development-only-secret",

  store: sessionStore,

  resave: false,
  saveUninitialized: false,
  rolling: true,

  cookie: {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    maxAge: 20 * 60 * 1000
  }
};

module.exports = {
  sessionConfig
};
