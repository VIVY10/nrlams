const db = require('../config/database');

class Province {
    static async createProvince(province_name, province_code, connection) {
        const sql = 'INSERT INTO provinces (province_name, province_code) VALUES (?, ?)';
        return connection.execute(sql, [province_name, province_code]);
    }

    static async getProvinces() {
        const [rows] = await db.execute(`select * from provinces ORDER BY provinces.province_name`)
        return rows;
    }

    static async getProvinceById(id) {
        const [rows] = await db.execute(`SELECT * FROM provinces where province_id = ?`, [id])
        return rows;
    }

    static async getProvinceUserById(id) {
        const [rows] = await db.execute(`SELECT * FROM provinces where province_id = ?`, [id])
        return rows;
    }

    static async getProvinceByName(province_name, province_code, connection) {
        const [rows] = await connection.execute(`SELECT * FROM provinces where province_name = ? OR province_code = ?`,
            [province_name, province_code])
        return rows;
    }

    static async getProvinceAdmins() {
        const [rows] = await db.execute(
            `SELECT 		
            u.user_id,
            u.fname,
            u.lname,
            u.username,
            u.email,
            r.role_id,
            r.role_name, 
            rc.category_id,
            rc.category_name,
            p.province_id,
            p.province_name
            FROM users u 
            JOIN roles r ON u.role_id = r.role_id 
            JOIN role_categories rc ON r.category_id = rc.category_id 
            JOIN provinces p ON p.province_id = u.province_id
            WHERE r.role_name = 'Provincial Admin'`
        )
        return rows[0];
    }

    static async updateProvince(province_id, province_name, province_code) {
        return db.execute(
            'UPDATE provinces SET province_name = ?, province_code = ? WHERE province_id = ?',
            [province_name, province_code, province_id]
        );
    }


    static async deleteProvince(id) {
        return db.execute('DELETE FROM provinces WHERE province_id = ?', [id]);
    }
}

module.exports = Province;
