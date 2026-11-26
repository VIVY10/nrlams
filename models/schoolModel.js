const db = require('../config/database');

// Helper to generate next school code
const generateSchoolCode = async () => {
    const [rows] = await db.execute('SELECT MAX(school_code) as maxCode FROM schools');

    const maxCode = rows[0].maxCode;
 
    let nextNumber = 1;
    if (maxCode) {
        const numeric = parseInt(maxCode.replace(/\D/g, '')) || 0;
        nextNumber = numeric + 1;
    }

    return `SCH${String(nextNumber).padStart(3, '0')}`;
};

// const getAllSchools = async () => {
//     const [rows] = await db.execute('SELECT * FROM schools');
//     return rows;
// };

// const getSchoolsByDistrictId = async (id) => {
//     const sql = `SELECT 
//             s.school_id, 
//             s.school_name,
//             z.zone_id,
//             z.zone_name
//         FROM schools s
//         JOIN zones z ON z.zone_id = s.zone_id
//         WHERE z.district_id = ?
//         ORDER BY school_name`;
//     const [rows] = await db.execute(sql, [id]);
//     return rows;
// }

const getSchoolsByZoneId = async (id) => {
    const sql = `SELECT 
            s.school_id, 
            s.school_name,
            s.school_code,
            z.zone_id,
            z.zone_name,
            d.district_id,
            d.district_name,
            d.district_code
        FROM schools s
        JOIN zones z ON z.zone_id = s.zone_id
        JOIN districts d on d.district_id = z.district_id
        WHERE z.zone_id = ?
        ORDER BY school_name`;
    const [rows] = await db.execute(sql, [id]);
    return rows;
}


const getSchoolsByCode = async (school_code) => {
    const sql = `SELECT 
            *
        FROM schools s
        WHERE s.school_code = ?`;
    const [rows] = await db.execute(sql, [school_code]);
    return rows;
}


// const countAllSchools = async () => {
//     const [rows] = await db.execute('SELECT COUNT(school_id) AS totalDistrictSchools FROM schools');
//     return rows;
// };

// const countDistrictSchools = async (id) => {
//     const [rows] = await db.execute(`
//         SELECT COUNT(school_id) AS totalDistrictSchools FROM schools WHERE district_id = ?`,
//         [id]
//     );
//     return rows[0];
// };

// const countSchoolUsers = async (school_id) => {
//     const [rows] = await db.execute(
//         `SELECT COUNT(u.user_id) AS schoolUsers
//             FROM users u 
//             JOIN roles r ON u.role_id = r.role_id 
//             JOIN role_categories rc ON r.category_id = rc.category_id 
//             WHERE u.school_id = ?`, [school_id]
//     )
//     return rows[0];
// }

// const getSchoolById = async (id) => {
//     const [rows] = await db.execute('SELECT * FROM schools WHERE school_id = ?', [id]);
//     return rows[0];
// };

const createSchool = async (school_name, school_code, district_id, zone_id) => {
    const sql = `
        INSERT INTO schools (school_name, school_code, district_id, zone_id) 
        VALUES (?, ?, ?, ?)`;
    const [result] = await db.execute(sql, [school_name, school_code, district_id, zone_id]);
    return result.insertId;
};

const createSchoolAdmin = async (school_id, user_id, connection) => {
    const sql = `
        INSERT INTO school_admins (school_id, user_id) 
        VALUES (?, ?)`;
    const [result] = await (connection || db).execute(sql, [school_id, user_id]);
    return result;
};

// const updateSchool = async (school_id, school_code, school_name) => {
//     const sql = `
//         UPDATE schools 
//         SET school_name = ?, school_code = ?
//         WHERE school_id = ?`;
//     return await db.execute(sql, [school_name, school_code, school_id]);
// };

// const deleteSchool = async (id) => {
//     await db.execute('DELETE FROM schools WHERE school_id = ?', [id]);
// };

// const getPerformanceBySchoolId = async (id) => {
//     const [rows] = await db.execute(`
//         SELECT subject, average_score 
//         FROM school_performance 
//         WHERE school_id = ?`, [id]);
//     return rows;
// };

// const importSchools = async (schools) => {
//     for (const school of schools) {
//         const school_code = await generateSchoolCode();
//         const sql = `
//             INSERT INTO schools (school_name, school_code, district_id)
//             VALUES (?, ?, ?)`;
//         await db.execute(sql, [school.school_name, school_code, school.district_id]);
//     }
// };

// const lowPerformingSchools = async (district_id) => {
//     const [results] = await db.execute(`
//         SELECT 
//             s.school_name,
//             AVG(m.performance_score) as avg_score
//         FROM teacher_monitorings m
//         JOIN schools s ON m.school_id = s.school_id
//         JOIN zones z ON z.zone_id = s.zone_id
//         WHERE z.district_id = ?
//         GROUP BY 
//             s.school_id, s.school_name
//         ORDER BY 
//             avg_score ASC
//         LIMIT 3`,
//         [district_id])
//     return results;
// };

// const dataIssues = async (district_id) => {
//     const [rows] = await db.execute(`
//         SELECT 
//     s.school_id,
//     s.school_name,
//     t.teacher_count,
//     ta.attendance_count,
//     tr.report_count,
//     CASE 
//         WHEN teacher_count = 0 THEN 'No teacher records'
//         WHEN attendance_count = 0 THEN 'No attendance records'
//         WHEN report_count = 0 THEN 'No performance reports'
//         ELSE 'Incomplete data'
//     END as issue_type
// FROM 
//     schools s
// LEFT JOIN (
//     SELECT 
//         school_id, 
//         COUNT(DISTINCT user_id) as teacher_count
//     FROM 
//         users
//     WHERE 
//         role_id = 11
//     GROUP BY 
//         school_id
// ) t ON s.school_id = t.school_id
// LEFT JOIN (
//     SELECT 
//         school_id, 
//         COUNT(DISTINCT attendance_id) as attendance_count
//     FROM 
//         teacher_attendance
//     GROUP BY 
//         school_id
// ) ta ON s.school_id = ta.school_id
// LEFT JOIN (
//     SELECT 
//         school_id, 
//         COUNT(DISTINCT monitoring_id) as report_count
//     FROM 
//         teacher_monitorings
//     GROUP BY 
//         school_id
// ) tr ON s.school_id = tr.school_id
// WHERE 
//     (t.teacher_count = 0 OR 
//      ta.attendance_count = 0 OR 
//      tr.report_count = 0 OR
//      t.teacher_count IS NULL OR
//      ta.attendance_count IS NULL OR
//      tr.report_count IS NULL)
//      AND s.district_id = ?
// GROUP BY 
//     s.school_id, s.school_name, 
//     teacher_count, attendance_count, report_count`,
//         [district_id]);
//     return [rows];
// }

// const dataIssuesBySchoolId = async (district_id, school_id) => {
//     const [rows] = await db.execute(`
//         SELECT 
//     s.school_id,
//     s.school_name,
//     t.teacher_count,
//     ta.attendance_count,
//     tr.report_count,
//     CASE 
//         WHEN teacher_count = 0 THEN 'No teacher records'
//         WHEN attendance_count = 0 THEN 'No attendance records'
//         WHEN report_count = 0 THEN 'No performance reports'
//         ELSE 'Incomplete data'
//     END as issue_type
// FROM 
//     schools s
// LEFT JOIN (
//     SELECT 
//         school_id, 
//         COUNT(DISTINCT user_id) as teacher_count
//     FROM 
//         users
//     WHERE 
//         role_id = 11
//     GROUP BY 
//         school_id
// ) t ON s.school_id = t.school_id
// LEFT JOIN (
//     SELECT 
//         school_id, 
//         COUNT(DISTINCT attendance_id) as attendance_count
//     FROM 
//         teacher_attendance
//     GROUP BY 
//         school_id
// ) ta ON s.school_id = ta.school_id
// LEFT JOIN (
//     SELECT 
//         school_id, 
//         COUNT(DISTINCT monitoring_id) as report_count
//     FROM 
//         teacher_monitorings
//     GROUP BY 
//         school_id
// ) tr ON s.school_id = tr.school_id
// WHERE 
//     (t.teacher_count = 0 OR 
//      ta.attendance_count = 0 OR 
//      tr.report_count = 0 OR
//      t.teacher_count IS NULL OR
//      ta.attendance_count IS NULL OR
//      tr.report_count IS NULL)
//      AND s.district_id = ?
//      AND s.school_id = ?
// GROUP BY 
//     s.school_id, s.school_name, 
//     teacher_count, attendance_count, report_count`,
//         [district_id, school_id]);
//     return rows;
// }

// const getSchoolHodAndSeniorTeachers = async (district_id, school_id) => {
//     const [rows] = await db.execute(
//         `SELECT 		
//             u.user_id,
//             u.fname,
//             u.lname,
//             u.username,
//             u.email,
//             r.role_id,
//             r.role_name, 
//             rc.category_id,
//             rc.category_name,
//             s.school_id,
//             s.school_name,
//             d.district_id,
//             d.district_name,
//             p.province_id,
//             p.province_name
//             FROM users u 
//             JOIN roles r ON u.role_id = r.role_id 
//             JOIN role_categories rc ON r.category_id = rc.category_id
//             JOIN schools s ON s.school_id = u.school_id
//             JOIN provinces p ON p.province_id = u.province_id
//             JOIN districts d ON d.district_id = u.district_id
//             WHERE d.district_id = ?
//             AND s.school_id = ?
//             AND 
//                 r.role_name = 'HOD'
//                 OR r.role_name = 'Senoir Teacher'`,
//         [district_id, school_id]
//     )
//     return rows;
// }

const getSchoolHeadTeacher = async (school_id) => {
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
            s.school_id,
            s.school_name,
            d.district_id,
            d.district_name,
            p.province_id,
            p.province_name
            FROM school_admins sa
            join users u ON u.user_id = sa.user_id
            JOIN roles r ON u.role_id = r.role_id 
            JOIN role_categories rc ON r.category_id = rc.category_id
            JOIN schools s ON s.school_id = sa.school_id
            JOIN provinces p ON p.province_id = u.province_id
            JOIN districts d ON d.district_id = s.district_id
            WHERE s.school_id = ?
            AND r.role_name = ?`,
        [school_id, 'School Admin']
    )
    return rows;
}


// const getSchoolHeadTeacherById = async (user_id) => {
//     const [rows] = await db.execute(
//         `SELECT 		
//             u.user_id,
//             u.fname,
//             u.lname,
//             u.username,
//             u.email,
//             r.role_id,
//             r.role_name, 
//             rc.category_id,
//             rc.category_name,
//             s.school_id,
//             s.school_name,
//             d.district_id,
//             d.district_name,
//             p.province_id,
//             p.province_name
//             FROM school_admins sa
//             join users u ON u.user_id = sa.user_id
//             JOIN roles r ON u.role_id = r.role_id 
//             JOIN role_categories rc ON r.category_id = rc.category_id
//             JOIN schools s ON s.school_id = sa.school_id
//             JOIN provinces p ON p.province_id = u.province_id
//             JOIN districts d ON d.district_id = s.district_id
//             WHERE sa.user_id = ?
//             AND r.role_name = ?`,
//         [user_id, 'School Admin']
//     )
//     return rows;
// }

// const getSchoolUserById = async (user_id) => {
//     const [rows] = await db.execute(
//         `SELECT 		
//             u.user_id,
//             u.fname,
//             u.lname,
//             u.username,
//             u.email,
//             s.school_id,
//             s.school_name,
//             s.school_code,
//             s.zone_id,
//             d.district_id,
//             d.district_name,
//             p.province_id,
//             p.province_name,
//             r.role_id,
//             r.role_name, 
//             rc.category_id,
//             rc.category_name
//             FROM users u 
//             JOIN roles r ON u.role_id = r.role_id 
//             JOIN role_categories rc ON r.category_id = rc.category_id 
//             JOIN districts d ON d.district_id = u.district_id
//             JOIN provinces p ON p.province_id = d.province_id
//             JOIN schools s ON s.school_id = u.school_id
//             WHERE u.user_id = ?`, [user_id]
//     )
//     return rows;
// }


module.exports = {
    // saveObservation,
    createSchoolAdmin,
    // getAllSchools,
    // getSchoolById,
    // countAllSchools,
    // countDistrictSchools,
    // countSchoolUsers,
    createSchool,
    // updateSchool,
    // deleteSchool,
    // getPerformanceBySchoolId,
    // importSchools,
    // lowPerformingSchools,
    // dataIssues,
    // dataIssuesBySchoolId,
    // getSchoolsByDistrictId,
    getSchoolsByZoneId,
    // getSchoolHodAndSeniorTeachers,
    getSchoolHeadTeacher,
    // getSchoolHeadTeacherById,
    // getSchoolUserById,
    generateSchoolCode,
    getSchoolsByCode
};
