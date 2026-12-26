const analyticsModel = require("../models/analyticsModel");
 
exports.getUserActivity = async (user, type, start, end) => {
  try {
    const results = await analyticsModel.logUserActivity(
      user,
      type,
      start,
      end,
    );
    return results;
  } catch (error) {
    // console.log(error);
    throw error;
  }
};

exports.getHeatmap = async (limit = 20) => {
  try {
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const results = await analyticsModel.heatmap(safeLimit);
    return results;
  } catch (error) {
    // console.log(error);
    throw error;
  }
};
