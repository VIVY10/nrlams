const router = require("express").Router();
const dashboardController = require("../controllers/dashboardController");
const { authenticateUser, authorize } = require('../middleware/authMiddleware');

// 📍 Dashboard Landing Page (Dynamic by Role)
router.get('/dashboard', authenticateUser('/login'), dashboardController.showDashboard);
 
module.exports = router;
