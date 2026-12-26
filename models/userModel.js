const db = require('../config/database');

class User {
    static async createUser(final_fname, final_lname, gender, username, email, hashedPassword, roleId, finalProvinceId, finalDistrictId, finalZoneId, finalSchoolId, connection) {
        const sql = 'INSERT INTO users (fname, lname, gender, username, email, password, role_id, province_id, district_id, Zone_Id, school_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
        return (connection || db).execute(sql, [final_fname, final_lname, gender, username, email, hashedPassword, roleId, finalProvinceId, finalDistrictId, finalZoneId, finalSchoolId]);
    }

        static async findByUsername(username) {
        const sql = `
        SELECT 		
            u.user_id,
            u.password,
            u.status,
            u.is_locked,
            u.failed_login_attempts,
            u.locked_until,
			u.fname,
            u.lname,
            u.username,
            u.email,
            r.role_id,
			r.role_name, 
            rc.category_id,
			rc.category_name,
            p.province_id,
            p.province_name,
            d.district_id,
            d.district_name,
            s.school_id,
            s.school_name
            FROM users u 
            JOIN roles r ON u.role_id = r.role_id 
            JOIN role_categories rc ON r.category_id = rc.category_id 
            LEFT JOIN provinces p ON p.province_id = u.province_id
            LEFT JOIN districts d ON d.district_id = u.district_id 
            LEFT JOIN schools s ON s.school_id = u.school_id
            WHERE u.username = ?`
        const rows = await db.execute(sql, [username]);
        return rows[0];
    }

        static async getUserById(id) {
        const [rows] = await db.execute(
            `
            SELECT 		
            u.user_id,
            u.password,
            u.status,
            u.is_locked,
            u.failed_login_attempts,
            u.locked_until,
			u.fname,
            u.lname,
            u.username,
            u.email,
            r.role_id,
			r.role_name, 
            rc.category_id,
			rc.category_name,
            p.province_id,
            p.province_name,
            d.district_id,
            d.district_name,
            s.school_id,
            s.school_name
            FROM users u 
            JOIN roles r ON u.role_id = r.role_id 
            JOIN role_categories rc ON r.category_id = rc.category_id 
            LEFT JOIN provinces p ON p.province_id = u.province_id
            LEFT JOIN districts d ON d.district_id = u.district_id 
            LEFT JOIN schools s ON s.school_id = u.school_id
            WHERE u.user_id = ?
            `, [id]
        )
        return rows[0];
    }



    // static async getUserByEmail(email) {
    //     const sql = `SELECT 
    //                     u.user_id,
    //                     u.fname,
    //                     u.lname,
    //                     u.username,
    //                     u.email,
    //                     u.password,
    //                     u.password,
    //                     r.role_name,
    //                     rc.category_name
    //                 FROM users u 
    //                 JOIN roles r on r.role_id = u.role_id
    //                 JOIN role_categories rc on rc.category_id = r.category_id
    //                 WHERE email = ?`
    //     const [rows] = await db.execute(sql, [email]);
    //     return rows[0];
    // }

    // static async updatePassword(connection, email, hashedPassword) {
    //     const [result] = await (connection || db).execute(
    //         "UPDATE users SET password = ? WHERE email = ?",
    //         [hashedPassword, email]
    //     );
    //     return result;
    // };


    static async findUserByEmail(email) {
        const sql = `SELECT 
                        u.user_id,
                        u.fname,
                        u.lname,
                        u.username,
                        u.email,
                        u.password,
                        u.password,
                        r.role_name,
                        rc.category_name
                    FROM users u 
                    JOIN roles r on r.role_id = u.role_id
                    JOIN role_categories rc on rc.category_id = r.category_id
                    WHERE email = ?`
        const [rows] = await db.execute(sql, [email]);
        return rows;
    }


    // static async getUsersBySchoolId(id) {
    //     const [rows] = await db.execute(
    //         `SELECT 		 
    //         u.user_id,
	// 		u.fname,
    //         u.lname,
    //         u.username,
    //         u.email,
    //         r.role_id,
	// 		r.role_name, 
    //         rc.category_id,
	// 		rc.category_name
    //         FROM users u 
    //         JOIN roles r ON u.role_id = r.role_id 
    //         JOIN role_categories rc ON r.category_id = rc.category_id 
    //         WHERE u.school_id = ?`, [id]
    //     )
    //     return rows;
    // }

    // static async getDistrictUserById(user_id) {
    //     const [rows] = await db.execute(
    //         `SELECT 		
    //         u.user_id,
	// 		u.fname,
    //         u.lname,
    //         u.username,
    //         u.email,
    //         d.district_id,
    //         d.district_name,
    //         p.province_id,
    //         p.province_name,
    //         r.role_id,
	// 		r.role_name, 
    //         rc.category_id,
	// 		rc.category_name
    //         FROM users u 
    //         JOIN roles r ON u.role_id = r.role_id 
    //         JOIN role_categories rc ON r.category_id = rc.category_id 
    //         JOIN districts d ON d.district_id = u.district_id
    //         JOIN provinces p ON p.province_id = d.province_id
    //         WHERE u.user_id = ?`, [user_id]
    //     )
    //     return rows[0];
    // }

    // static async getUserByDistrictIdAndProvinceId(district_id = null, province_id = null) {
    //     let sql =
    //         `SELECT 		
    //         u.user_id,
    //         u.fname,
    //         u.lname,
    //         u.username,
    //         u.email,
    //         d.district_id,
    //         d.district_name,
    //         p.province_id,
    //         p.province_name,
    //         r.role_id,
    //         r.role_name, 
    //         rc.category_id,
    //         rc.category_name
    //         FROM users u 
    //         JOIN roles r ON u.role_id = r.role_id 
    //         JOIN role_categories rc ON r.category_id = rc.category_id 
    //         JOIN districts d ON d.district_id = u.district_id
    //         JOIN provinces p ON p.province_id = d.province_id
    //         WHERE 1 = 1`;

    //     const params = [];

    //     if (district_id) {
    //         sql += ' AND u.district_id = ?';
    //         params.push(district_id);
    //     }

    //     if (province_id) {
    //         sql += ' AND p.province_id = ?';
    //         params.push(province_id);
    //     }

    //     const [rows] = await db.execute(sql, params);
    //     return rows;
    // }



    // static async updateUser(id, fname, lname, email, password, role, school_id) {
    //     const fields = [];
    //     const values = [];

    //     if (fname) { fields.push('fname = ?'); values.push(fname); }
    //     if (lname) { fields.push('lname = ?'); values.push(lname); }
    //     if (email) { fields.push('email = ?'); values.push(email); }
    //     if (password) { fields.push('password = ?'); values.push(password); }
    //     if (role) { fields.push('role = ?'); values.push(role); }
    //     if (school_id !== undefined) { fields.push('school_id = ?'); values.push(school_id); }

    //     values.push(id);
    //     const sql = `UPDATE users SET ${fields.join(', ')} WHERE user_id = ?`;

    //     return db.execute(sql, values);
    // }

    // static async deleteUser(id) {
    //     return db.execute('DELETE FROM users WHERE user_id = ?', [id]);
    // }

    // static async deleteSession(id) {
    //     const sql = `
    //     DELETE FROM sessions
    //     WHERE JSON_EXTRACT(data, '$.passport.user') = ?
    //   `;
    //     return db.execute(sql, id)
    // }

    static async listUsers(province_id = null, district_id = null, school_id = null) {
        let sql = `
        SELECT 
            u.user_id, u.fname, u.lname, u.gender, u.username, u.email,
            s.school_id, s.school_name,
            r.role_id, r.role_name,
            z.zone_id, z.zone_name,
            d.district_id, d.district_name,
            p.province_id, p.province_name
        FROM users u
        JOIN roles r ON r.role_id = u.role_id
        LEFT JOIN schools s ON u.school_id = s.school_id
        LEFT JOIN zones z ON u.zone_id = z.zone_id
        LEFT JOIN districts d ON u.district_id = d.district_id
        LEFT JOIN provinces p ON u.province_id = p.province_id
        WHERE 1=1
    `;

        const params = [];

        if (province_id !== null) {
            sql += ' AND p.province_id = ?';
            params.push(province_id);
        }
        if (district_id !== null) {
            sql += ' AND d.district_id = ?';
            params.push(district_id);
        }
        if (school_id !== null) {
            sql += ' AND u.school_id = ?';
            params.push(school_id);
        }

        // Optional: add ORDER BY u.fname, u.lname

        const [rows] = await db.execute(sql, params);
        return rows;
    }
}

module.exports = User;
