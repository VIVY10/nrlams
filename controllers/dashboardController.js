const dashboardModel = require('../models/dashboardModel');
const userController = require('./userController');
const roleController = require('./roleController');
const { HOME } = require("../config/constants");

exports.showDashboard = async (req, res) => {
  try {
    const { user_id, role_name } = req.user;

    const user = await userController.getUserById(user_id);
    const roleCategories = await roleController.getRoleCategories();

    const renderDashboard = (view, data = {}) => {
      if (!view) {
        return res.status(403).json({ message: 'No dashboard available for this role' });
      }
      res.redirect(view);
    };

    if (roleCategories.SYSTEM.includes(user.category_name)) {
      return renderDashboard(HOME[role_name]);
    }

    if (roleCategories.PROVINCIAL.includes(user.category_name)) {
      
      return renderDashboard(view);
    }

    if (roleCategories.DISTRICT.includes(user.category_name)) {
      const { district_id } = req.user
      const dashboardData = []

      if (!dashboardData.districtSchools) {
        return res.status(403).json({ message: 'Cannot fetch schools data' });
      }

      return renderDashboard(view, {
        roleCategories,
        ...dashboardData
      });
    }

    if (roleCategories.SCHOOL.includes(user.category_name)) {
      const { school_id } = req.user
      const dashboardData = []
      if (!dashboardData) {
        return res.status(403).json({ message: 'Cannot fetch schools users data' });
      }

      return renderDashboard(view, {
        roleCategories,
        ...dashboardData
      });
    }

    res.status(403).json({ message: 'No dashboard available for this role' });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Error loading dashboard' });
  }
};

// Summary Statistics
exports.getSummaryStats = async (req, res) => {
  try {
    const stats = await dashboardModel.getSummaryStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Performance Trends
exports.getPerformanceData = async (req, res) => {
  try {
    const data = await dashboardModel.getPerformanceTrends();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Attendance Trends
exports.getAttendanceTrends = async (req, res) => {
  try {
    const data = await dashboardModel.getAttendanceTrends();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// System Alerts
exports.getSystemAlerts = async (req, res) => {
  try {
    const alerts = await dashboardModel.getSystemAlerts();
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
