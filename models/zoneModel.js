const db = require('../config/database');

class Zones {
    static async createZone(zone_name, district_id) {
        const sql = 'INSERT INTO zones (zone_name, district_id) VALUES (?, ?)';
        return db.execute(sql, [zone_name, district_id]);
    }

    static async getZoneByName(zone_name) {
        const sql = `SELECT *
                    FROM zones
                    WHERE zone_name = ?`
        const [rows] = await db.execute(sql, [zone_name]);
        return rows;
    }


    static async getZoneById(id) {
        const sql = `SELECT 
                        zone_name,
                        zone_id,
                        district_id
                    FROM zones
                    WHERE zone_id = ?`
        const [rows] = await db.execute(sql, [id]);
        return rows;
    }

    static async getZonesByDistrictId(id) {
        const [rows] = await db.execute(
            `SELECT 
                zone_name,
                zone_id,
                district_id
            FROM zones
            WHERE district_id = ?`, [id]
        )
        return rows;
    }

    // static async countZonesByDistrictId(id) {
    //     const [rows] = await db.execute(
    //         `SELECT COUNT (zone_id) AS districtZones
    //         FROM zones
    //         WHERE district_id = ?`, [id]
    //     )
    //     return rows;
    // }

    // static async updateZone(zone_id, zone_name) {
    //     return db.execute(
    //         `UPDATE zones SET zone_name = ? WHERE zone_id = ?`,
    //         [zone_name, zone_id]
    //     );
    // }

    // static async deleteZone(zone_id) {
    //     return db.execute('DELETE FROM zones WHERE zone_id = ?', [zone_id]);
    // }


    // static async listZones(district_id = null, zone_id = null) {
    //     let sql = `
    //         SELECT z.*, d.district_name, d.district_id
    //         FROM zones z
    //         JOIN districts d ON z.district_id = d.district_id
    //         WHERE 1=1
    //     `;
    //     const params = [];

    //     if (district_id) {
    //         sql += ' AND d.district_id = ?';
    //         params.push(district_id);
    //     }

    //     if (zone_id) {
    //         sql += ' AND z.zone_id = ?';
    //         params.push(zone_id);
    //     }

    //     const [rows] = await db.execute(sql, params);
    //     return rows;
    // }
}

module.exports = Zones;
