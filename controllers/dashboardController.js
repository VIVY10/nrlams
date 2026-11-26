const dashboardModel = require('../models/dashboardModel');
const userController = require('./userController');
const schoolController = require('./schoolController');
const districtController = require('./districtController');
const roleController = require('./roleController');
const zoneController = require('./zoneController');

exports.showDashboard = async (req, res) => {
  try {
    const { user_id } = req.user;

    const user = await userController.getUserById(user_id);
    const roleCategories = await roleController.getRoleCategories();
    const getDistrictDashboardData = async (districtId) => {
      return {
        districtSchools: await schoolController.countDistrictSchools(districtId),
        districtZones: await zoneController.countZonesByDistrictId(districtId),
        districtUsers: await districtController.districtUsers(districtId),
        // todaysAttendance: await attendanceController.todayAttendanceDistrictSummary(districtId),
        // districtReportCount: await reportController.countAllDistrictReports(districtId),
        // lowPerformingSchools: await schoolController.lowPerformingSchools(districtId),
        // dataIssues: await schoolController.dataIssues(districtId),
      };
    };

    const getSchoolDashboardData = async (school_id) => {
      return {
        schoolUsers: [],
        schoolReportCount: [],
        dataIssues: []
        // schoolUsers: await schoolController.countSchoolUsers(school_id),
        // schoolReportCount: await reportController.countAllSchoolReports(school_id)
        // dataIssues: await schoolController.dataIssues(school_id),
      };
    };

    const renderDashboard = (view, data = {}) => {
      if (!view) {
        return res.status(403).json({ message: 'No dashboard available for this role' });
      }
      res.render(view, { user, ...data });
    };

    if (roleCategories.SYSTEM.includes(user.category_name)) {
      return renderDashboard('./dashboard/super-admin-dashboard');
    }

    if (roleCategories.PROVINCIAL.includes(user.category_name)) {
      const view = `./dashboard/provincial/${user.role_name.toLowerCase()}-dashboard`;
      return renderDashboard(view);
    }

    if (roleCategories.DISTRICT.includes(user.category_name)) {
      const { district_id } = req.user
      const dashboardData = await getDistrictDashboardData(district_id);

      if (!dashboardData.districtSchools) {
        return res.status(403).json({ message: 'Cannot fetch schools data' });
      }

      const view = `./dashboard/district/${user.role_name.toLowerCase().replace(' ', '-')}-dashboard`;
      return renderDashboard(view, {
        roleCategories,
        ...dashboardData
      });
    }

    if (roleCategories.SCHOOL.includes(user.category_name)) {
      const { school_id } = req.user
      const dashboardData = await getSchoolDashboardData(school_id);
      if (!dashboardData.schoolUsers) {
        return res.status(403).json({ message: 'Cannot fetch schools users data' });
      }

      const view = `./dashboard/school/${user.role_name.toLowerCase().replace(' ', '-')}-dashboard`;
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
