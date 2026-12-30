module.exports = {
  ROLES: { super_admin: 'Super Admin', nrcc: 'National Resource Centre Coordinator', prcc: 'Provincial Resource Centre Coordinator', drcc: 'District Resource Centre Coordinator', school: 'School User' },
  HOME: { super_admin: '/admin/dashboard', nrcc: '/national', prcc: '/province', drcc: '/district', school: '/school' },
  LEVELS: [
    { code: 0, label: 'Red', desc: 'Non-reader / needs urgent support' },
    { code: 1, label: 'Yellow', desc: 'Developing reader' },
    { code: 2, label: 'Green', desc: 'Meeting expectations' }
  ],
  GRADES: [1, 2, 3],
  BENCHMARK: 2, // level >= 2 (Green) counts as "at benchmark"
  PERIODS: [{ key: 'week5', label: 'Week 5' }, { key: 'week8', label: 'Week 8' }, { key: 'week12', label: 'Week 12' }]
};
