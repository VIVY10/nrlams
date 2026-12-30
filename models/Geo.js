const { query, one } = require("../config/db");
module.exports = {
  provinces: () => query("SELECT * FROM provinces ORDER BY province_name"),
  province: (id) => one("SELECT * FROM provinces WHERE province_id=?", [id]),
  districts: () =>
    query(
      "SELECT d.*, p.province_name province FROM districts d JOIN provinces p ON p.province_id = d.province_id ORDER BY p.province_name, d.district_name",
    ),

  district: (id) => one("SELECT * FROM districts WHERE district_id = ?", [id]),

  schools: () =>
    query(
      `SELECT 
        s.*,
        d.district_name district 
      FROM schools s 
      JOIN districts d ON d.district_id = s.district_id 
      ORDER BY d.district_name, s.school_name`,
    ),

  school: (id) => one("SELECT * FROM schools WHERE school_id=?", [id]),

  schoolsOfDistrict: (did) =>
    query("SELECT * FROM schools WHERE district_id=? ORDER BY school_name", [did]),

  unassignedSchools: (did) =>
    query(
      "SELECT * FROM schools WHERE district_id = ? AND district_id NOT IN (SELECT school_id FROM users WHERE school_id IS NOT NULL) ORDER BY school_name",
      [did],
    ),

  addProvince: async (n) =>
    (await query("INSERT INTO provinces(name) VALUES(?)", [n])).insertId,

  addDistrict: async (pid, n) =>
    (
      await query("INSERT INTO districts(province_id, district_name) VALUES(?,?)", 
        [pid, n, ])
    ).insertId,

  addSchool: async (did, n, code) =>
    (
      await query("INSERT INTO schools(district_id, school_name, school_code) VALUES(?,?,?)", 
        [did, n, code || null,])
    ).insertId,
};
