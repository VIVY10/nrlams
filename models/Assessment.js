const { query } = require("../config/db");
module.exports = {
  
  roster: (sid, grade, f) =>
    query(
      `SELECT l.*,a.level FROM learners l
    LEFT JOIN assessments a ON a.learner_id=l.id AND a.year=? AND a.term=? AND a.period=?
    WHERE l.school_id=? AND l.active=1 ${grade ? "AND l.grade=?" : ""} ORDER BY l.grade,l.last_name,l.first_name`,
      [f.year, f.term, f.period, sid].concat(grade ? [grade] : []),
    ),

  save: (learnerId, sid, f, level, userId) =>
    query(
      `INSERT INTO assessments(learner_id,school_id,year,term,period,level,recorded_by) VALUES(?,?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE level=VALUES(level),recorded_by=VALUES(recorded_by),updated_at=NOW()`,
      [learnerId, sid, f.year, f.term, f.period, level, userId],
    ),
};
