const { query, one, tx } = require("../config/db");
const bcrypt = require("bcryptjs");

const BASE = `SELECT u.*, r.role_name, p.province_name province,d.district_name district, s.school_name school FROM users u
 JOIN roles r ON r.role_id = u.role_id
 JOIN role_categories rc ON rc.category_id = r.category_id 
 LEFT JOIN provinces p ON p.province_id = u.province_id LEFT JOIN districts d ON d.district_id = u.district_id LEFT JOIN schools s ON s.school_id = u.school_id`;
module.exports = {
  // byEmail: (e) =>
  //   one("SELECT * FROM users WHERE email=?", [String(e).toLowerCase()]),
  // byId: (id) => one("SELECT * FROM users WHERE id=?", [id]),
  // async create({
  //   name,
  //   email,
  //   password,
  //   role,
  //   province_id = null,
  //   district_id = null,
  //   school_id = null,
  // }) {
  //   const hash = await bcrypt.hash(password, 12);
  //   return (
  //     await query(
  //       "INSERT INTO users(name,email,password_hash,role,province_id,district_id,school_id) VALUES(?,?,?,?,?,?,?)",
  //       [
  //         name,
  //         email.toLowerCase(),
  //         hash,
  //         role,
  //         province_id,
  //         district_id,
  //         school_id,
  //       ],
  //     )
  //   ).insertId;
  // },
  
  list: () => query(BASE + " ORDER BY u.fname"),
  schoolUsersInDistrict: (did) =>
    query(BASE + " WHERE r.role_name = 'school' AND s.district_id = ? ORDER BY s.school_name", [
      did,
    ]),
  setActive: (id, a) =>
    query(
      "UPDATE users SET active = ?, failed_attempts = 0, locked_until = NULL WHERE user_id = ?",
      [a, id],
    ),
  async setPassword(id, pw) {
    return query(
      "UPDATE users SET password = ?, failed_attempts = 0, locked_until = NULL WHERE user_id = ?",
      [await bcrypt.hash(pw, 12), id],
    );
  },
  async fail(u) {
    const n = u.failed_attempts + 1;
    await query(
      "UPDATE users SET failed_attempts = ?, locked_until = ? WHERE user_id=?",
      [n, n >= 5 ? Date.now() + 15 * 60000 : null, u.id],
    );
    return n;
  },
  clearFails: (id) =>
    query("UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE user_id=?", [
      id,
    ])

};
