const { query, one } = require("../config/db");
module.exports = {
  create: async (l) =>
    (
      await query(
        "INSERT INTO learners(school_id,first_name,last_name,gender,grade) VALUES(?,?,?,?,?)",
        [l.school_id, l.first_name, l.last_name, l.gender, l.grade],
      )
    ).insertId,

  list: (sid) =>
    query(
      "SELECT * FROM learners WHERE school_id=? AND active=1 ORDER BY grade,last_name,first_name",
      [sid],
    ),

  count: async (sid) =>
    (
      await one(
        "SELECT COUNT(*) c FROM learners WHERE school_id=? AND active=1",
        [sid],
      )
    ).c,
    
  deactivate: (id, sid) =>
    query("UPDATE learners SET active=0 WHERE id=? AND school_id=?", [id, sid]),
};
