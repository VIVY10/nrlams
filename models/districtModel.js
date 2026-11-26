const db = require('../config/database');

class District {
    static async createDistrict(connection, province_id, district_name, district_code, education_office_address, contact_number) {
        const sql = 'INSERT INTO districts (province_id, district_name, district_code, education_office_address, contact_number) VALUES (?, ?, ?, ?, ?)';
        const results = connection.execute(sql, [province_id, district_name, district_code, education_office_address, contact_number]);
        return results;
    }

    static async getDistricts() {
        const [rows] = await db.execute(`select * from districts`)
        return rows;
    }

    static async getDistrictById(id) {
        const sql = `SELECT province_id, district_id, district_name, district_code, education_office_address, contact_number FROM districts WHERE district_id = ? ORDER BY district_name`;
        const [rows] = await db.execute(sql, [id]);
        return rows;
    }

    static async getDistrictByNameAndCode(connection, district_name, district_code) {
        const sql = `SELECT district_id, district_name FROM districts WHERE district_name = ? AND district_code = ?`;
        const [rows] = await connection.execute(sql, [district_name, district_code]);
        return rows;
    }


    static async getDistrictByProvinceId(id) {
        const sql = `SELECT district_id, district_name, district_code, education_office_address, contact_number FROM districts WHERE province_id = ? ORDER BY district_name`;
        const [rows] = await db.execute(sql, [id]);
        return rows;
    }


    static async districtUsers(id) {
        const [rows] = await db.execute(
            'SELECT COUNT(*) AS totalDistrictUsers FROM users WHERE district_id = ?',
            [id]
        );
        return rows[0];
    }

    static async updateDistrict(district_name, district_code, district_id, education_office_address, contact_number) {
        return db.execute(
            'UPDATE districts SET district_name = ?, district_code = ?, education_office_address = ?, contact_number = ? WHERE district_id = ?',
            [district_name, district_code, education_office_address, contact_number, district_id]
        );
    }

    static async deleteDistrict(id) {
        return db.execute('DELETE FROM districts WHERE district_id = ?', [id]);
    }
}

module.exports = District;
