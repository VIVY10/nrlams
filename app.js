
const express = require("express");
const path = require("path");
const session = require("express-session");
const passport = require("passport");
const flash = require("connect-flash");
const methodOverride = require("method-override");

// =======================
// Configuration
// =======================

require("./config/passport.js");

const { sessionConfig } = require("./config/sessionStore.js");

const {
  notFound,
  errorHandler
} = require("./middleware/errorHandler");

const { configureSecurity } = require("./security/security");
const activityMonitor = require('./middleware/activityMonitor.js')

const CONSTANTS = require("./config/constants");
const Report = require("./models/Report");
const csrf = require("./middleware/csrf");

// =======================
// Initialize Express
// =======================

const app = express();

// =======================
// Security Middleware
// Helmet, CSP, CORS, compression
// =======================

configureSecurity(app);

// =======================
// View Engine
// =======================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// =======================
// Global Application Locals
// Available in all EJS views
// =======================

Object.assign(app.locals, {
  ROLES: CONSTANTS.ROLES,
  LEVELS: CONSTANTS.LEVELS,
  PERIODS: CONSTANTS.PERIODS,
  GRADES: CONSTANTS.GRADES,
  BENCHMARK: CONSTANTS.BENCHMARK,
  pct: Report.pct,
  rowPct: Report.rowPct
});

// =======================
// Request Body Middleware
// =======================

app.use(express.urlencoded({ extended: true }));

app.use(express.json({ limit: "1mb" }));

app.use(methodOverride("_method"));

// =======================
// Static Files
// =======================

app.use(express.static(path.join(__dirname, "public")));

// =======================
// Session Management
// =======================

app.use(session(sessionConfig));

// =======================
// Flash Messages
// =======================

app.use(flash());

// =======================
// Passport Initialization
// =======================

app.use(passport.initialize());
app.use(passport.session());

// =======================
// CSRF Protection
// =======================

// Mount your CSRF middleware here if it is not
// already registered inside configureSecurity().
// It must execute after session middleware and
// before routes that require CSRF protection.

app.use(csrf);

// =======================
// Global Response Locals
// =======================

app.use((req, res, next) => {

  // Authenticated user supplied by Passport
  res.locals.user = req.user || null;

  // Retrieve flash messages once per request
  const successMessages = req.flash("success");
  const errorMessages = req.flash("error");

  res.locals.successMessages = successMessages;
  res.locals.errorMessages = errorMessages;

  // Supports the existing header.ejs flash variable
  res.locals.flash =
    successMessages[0] ||
    errorMessages[0] ||
    null;

  next();
});

// =======================
// Access Logging
// =======================

// app.use((req, res, next) => {

//   res.on("finish", () => {

//     if (
//       req.user &&
//       req.method === "GET" &&
//       res.statusCode < 400
//     ) {
//       Log.write(
//         req,
//         "access",
//         `GET ${req.path}`
//       ).catch((error) => {
//         console.error("Access logging failed:", error);
//       });
//     }

//   });

//   next();
// });

// =======================
// Route Imports
// =======================

const authRoutes = require("./routes/authRoutes.js");
const dashboardRoutes = require("./routes/dashboardRoutes.js");
const homeRoutes = require("./routes/homeRoutes.js");
const nationalRoutes = require("./routes/nationalRoutes.js");
const adminRoutes = require("./routes/adminRoutes.js")

const userRoutes = require("./routes/userRoutes.js");
const roleRoutes = require("./routes/roleRoutes.js");
const provinceRoutes = require("./routes/provinceRoutes.js");
const districtRoutes = require("./routes/districtRoutes.js");
const zoneRoutes = require("./routes/zoneRoutes.js");
const schoolRoutes = require("./routes/schoolRoutes.js");
const analyticsRoutes = require("./routes/analyticsRoutes");

// Future routes
// const assignmentRoutes = require("./routes/assignmentRoutes");
// const attendanceRoutes = require("./routes/attendanceRoutes");
// const performanceRoutes = require("./routes/performanceRoutes");
// const reportRoutes = require("./routes/reportRoutes");
// const resetPasswordRoutes = require("./routes/passwordRoutes");

// =======================
// Activity Monitoring
// =======================

app.use(activityMonitor);

// =======================
// Application Routes
// =======================

app.use("/", homeRoutes);
app.use("/", authRoutes);
app.use("/", dashboardRoutes);
app.use("/", nationalRoutes);
app.use("/", adminRoutes);

app.use("/", userRoutes);
app.use("/", roleRoutes);
app.use("/", provinceRoutes);
app.use("/", districtRoutes);
app.use("/", zoneRoutes);
app.use("/", schoolRoutes);
app.use("/", analyticsRoutes);

// Future routes
// app.use("/passwords", resetPasswordRoutes);
// app.use("/assignments", assignmentRoutes);
// app.use("/attendance", attendanceRoutes);
// app.use("/performance", performanceRoutes);
// app.use("/reports", reportRoutes);

// =======================
// 404 Handler
// =======================

app.use(notFound);

// =======================
// Global Error Handler
// =======================

app.use(errorHandler);

// =======================
// Export Application
// =======================

module.exports = app;
