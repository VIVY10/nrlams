const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analyticsController");
const analyticsModel = require("../models/analyticsModel");
const { authenticateUser, authorize } = require("../middleware/authMiddleware");
const { validate } = require("../validators/validate.js");
const {
  getReportValidators,
  heartbeatValidators,
  durationValidators,
} = require("../validators/analytics.js");
const { matchedData } = require("express-validator");

const adminOnly = [authenticateUser(), authorize("super_admin")];

router.get("/user_logs", ...adminOnly, async (req, res) => {
  res.render("./analytics/user_logs");
});

router.get("/user-activity", ...adminOnly, getReportValidators(), validate, async (req, res) => {
    try {
      const data = matchedData(req);

      const { user = "", type = "", start = "", end = "" } = data;
      const results = await analyticsController.getUserActivity(
        user,
        type,
        start,
        end,
      );
      return res.json(results);
    } catch (err) {
      return res.status(500).json({ error: "Failed to load activity logs" });
    }
  },
);

router.post(
  "/heartbeat",
  ...adminOnly,
  heartbeatValidators(),
  validate,
  async (req, res) => {
    try {
      const data = matchedData(req);
      const { page, duration } = data;
      await analyticsModel.updateUserDuration(
        req,
        page || req.originalUrl,
        duration || 0,
      );
      res.sendStatus(200);
    } catch (err) {
        console.log(err)
      res.sendStatus(500);
    }
  },
);

router.post(
  "/exit",
  ...adminOnly,
  heartbeatValidators(),
  validate,
  async (req, res) => {
    try {
      const body = matchedData(req) || {}; // <-- prevent undefined

      const page = body.page || req.originalUrl || "unknown";
      const duration = Number(body.duration) || 0;

      await analyticsModel.updateUserDuration(req, page, duration, true);

      res.sendStatus(200);
    } catch (err) {
      res.sendStatus(500);
    }
  },
);

router.post(
  "/pause",
  ...adminOnly,
  durationValidators(),
  validate,
  async (req, res) => {
    try {
      const data = matchedData(req);
      const { duration } = data;
      await analyticsModel.updateUserDuration(
        req,
        req.originalUrl,
        duration || 0,
      );
      res.sendStatus(200);
    } catch (err) {
      res.sendStatus(500);
    }
  },
);

router.get("/heatmap", async (req, res) => {
  try {
    const rows = await analyticsController.getHeatmap();
    return res.json(rows);
  } catch (err) {
    console.error("Heatmap route error:", err);

    return res.status(500).json({
      error: "Failed to load heatmap",
    });
  }
});

router.get("/export-csv", ...adminOnly, async (req, res) => {
  try {
    const csv = await analyticsModel.exportCSV();
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="analytics.csv"',
    );
    res.setHeader("Content-Type", "text/csv");
    res.send(csv);
  } catch (err) {
    res.sendStatus(500);
  }
});

module.exports = router;
