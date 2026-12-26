const { PERIODS } = require("../config/constants");

module.exports = (req) => {
  const q = req.query || {};
  return {
    year: parseInt(q.year) || new Date().getFullYear(),
    term: [1, 2, 3].includes(+q.term) ? +q.term : 1,
    period: PERIODS.some((p) => p.key === q.period) ? q.period : "week5",
  };
};
