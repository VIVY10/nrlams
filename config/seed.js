require("dotenv").config();
const db = require("./seedDb");
const bcrypt = require('bcryptjs');
const { district } = require("../models/Geo");

(async () => {
  await db.init();
  if (
    !(await db.one(`
    SELECT 		
            u.user_id,
            u.status,
			      u.fname,
            u.lname,
            u.username,
            u.email
            FROM users u 
            JOIN roles r ON u.role_id = r.role_id 
            JOIN role_categories rc ON r.category_id = rc.category_id 
            WHERE r.role_name = "super_admin"`))
  ) {

    const hashedPw = await bcrypt.hash("Admin@1234", 10);

    await db.query(
      `
      INSERT INTO users (fname, lname, gender, username, email, password, role_id, province_id, district_id, zone_id, school_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL)
      `,
      ["System", "Administrator", "m", "admin", "admin@example.org", hashedPw, 7],
    );
    console.log(
      `Super admin created.\n  username: admin\n  password: ${pw}\n(Change it after first login.)`,
    );
  } else console.log("Super admin already exists.");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
