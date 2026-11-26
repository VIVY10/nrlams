const db = require('../config/database');

class Role {
    // static async createRole(role_name, category_id) {
    //     const sql = 'INSERT INTO roles (role_name, category_id) VALUES (?, ?)';
    //     return db.execute(sql, [role_name, category_id]);
    // }

    // static async createRoleCategory(category_name) {
    //     const sql = 'INSERT INTO role_categories (category_name) VALUES (?)';
    //     return db.execute(sql, [category_name]);
    // }

    // static async getRoleCategory() {
    //     const [rows] = await db.execute(`select * from role_categories`)
    //     return rows;
    // }


    static async getUserRoles() {
        const [rows] = await db.execute(
            `SELECT 
                r.role_id,
                r.role_name,
                rc.category_id,
                rc.category_name
            FROM roles r
            JOIN role_categories rc ON rc.category_id = r.category_id`
        )
        return rows;
    }


    static async getRoleCategories() {
        // Fetch role categories from database
        const [categories] = await db.execute(`
          SELECT category_name, GROUP_CONCAT(category_name) as roles 
          FROM role_categories
          GROUP BY category_name
        `);

        // Transform into structured format
        return categories.reduce((acc, { category_name, roles }) => {
            acc[category_name.toUpperCase()] = roles.split(',');
            return acc;
        }, {});
    }


    static async getRoleById(id) {
        const sql = `SELECT * FROM roles WHERE role_id = ? ORDER BY role_name`;
        const [rows] = await db.execute(sql, [id]);
        return rows;
    }

    // static async getRoleCategoryById(id) {
    //     const sql = `SELECT * FROM role_categories WHERE category_id = ? ORDER BY category_name`;
    //     const [rows] = await db.execute(sql, [id]);
    //     return rows;
    // }



    // static async deleteRole(id) {
    //     return db.execute('DELETE FROM roles WHERE role_id = ?', [id]);
    // }

    // static async deleteRoleCategory(id) {
    //     return db.execute('DELETE FROM role_categories WHERE category_id = ?', [id]);
    // }
}

module.exports = Role;
