const School = require('../models/schoolModel');

// const getSummaryStats = async () => {
//   const [schools, assignments] = await Promise.all([
//     School.countDocuments(),
//     Assignment.countDocuments({ status: 'active' })
//   ]);
//   return { totalSchools: schools, activeAssignments: assignments };
// };
 
const getPerformanceTrends = async () => {
  // Replace with your performance trend aggregation
  const data = await Performance.aggregate([
    { $group: { _id: '$term', avgScore: { $avg: '$score' } } },
    { $sort: { _id: 1 } }
  ]);
  return data;
};

const getAttendanceTrends = async () => {
  const data = await Attendance.aggregate([
    {
      $group: {
        _id: { month: { $month: '$date' }, year: { $year: '$date' } },
        presentCount: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
        absentCount: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);
  return data;
};

const getSystemAlerts = async () => {
  return [
    { type: 'warning', message: 'Teacher deployment overdue in District X.' },
    { type: 'info', message: 'System upgrade scheduled for next weekend.' }
  ];
};

module.exports = {
  // getSummaryStats,
  getPerformanceTrends,
  getAttendanceTrends,
  getSystemAlerts
};
