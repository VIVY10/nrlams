const express = require("express");
const path = require("path");
const session = require("express-session");
const passport = require('passport');
const flash = require("connect-flash");
const methodOverride = require("method-override");

require('./config/passport.js');
const { sessionConfig } = require('./config/sessionStore.js');
const { notFound, errorHandler } = require("./middleware/errorHandler");
const activityMonitor = require("./middleware/activityMonitor.js")
const { configureSecurity } = require('./security/security');

const app = express();

// =======================
// Security Middleware (Helmet, CSP, CORS, compression)
// =======================
configureSecurity(app); // Must run before sessions, static files, and routes

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: "1mb" }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

app.use(session(sessionConfig));


// =======================
// Passport Initialization
// =======================
app.use(flash());
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");
  next();
});
app.use(passport.initialize());
app.use(passport.session());


// =======================
// Routes
// =======================
const authRoutes = require('./routes/authRoutes.js');
const dashboardRoutes = require('./routes/dashboardRoutes.js');
const homeRoutes = require('./routes/homeRoutes.js')

const userRoutes = require('./routes/userRoutes.js');
const roleRoutes = require('./routes/roleRoutes.js');
const provinceRoutes = require('./routes/provinceRoutes.js');
const districtRoutes = require('./routes/districtRoutes.js');
const zoneRoutes = require('./routes/zoneRoutes.js');
const schoolRoutes = require('./routes/schoolRoutes.js');

// const analyticsRoutes = require('./routes/analyticsRoutes');
// const assignmentRoutes = require('./routes/assignmentRoutes');
// const attendanceRoutes = require('./routes/attendanceRoutes');

// const performanceRoutes = require('./routes/performanceRoutes');

// const reportRoutes = require('./routes/reportRoutes');

// const resetPasswordRoutes = require('./routes/passwordRoutes');


// =======================
// activity Monitor attached globally
// this will be worked on later
// =======================
// app.use(activityMonitor);

// =======================
// attach routes globally
// =======================
app.use('/', homeRoutes);
app.use('/', authRoutes);
app.use('/', dashboardRoutes);

app.use('/', userRoutes);
app.use('/', roleRoutes);
app.use('/', provinceRoutes);
app.use('/', districtRoutes);
app.use('/', zoneRoutes);
app.use('/', schoolRoutes);

// app.use('/passwords', resetPasswordRoutes)
// app.use('/analytics', analyticsRoutes);
// app.use('/assignments', assignmentRoutes);
// app.use('/attendance', attendanceRoutes);
// app.use('/performance', performanceRoutes);

// app.use('/reports', reportRoutes);






app.use(notFound);
app.use(errorHandler);

module.exports = app;
