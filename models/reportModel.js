const db = require('../config/database');

const getAttendanceData = async () => {
    const [rows] = await db.execute(`
        SELECT s.student_name, a.date, a.status
        FROM attendance a
        JOIN students s ON a.student_id = s.id
        ORDER BY a.date DESC
    `);
    return rows;
};

const generateStandardReport = async ({ type, startDate, endDate }) => {
    const [rows] = await db.execute(`
        SELECT * FROM reports 
        WHERE report_type = ? AND date BETWEEN ? AND ?
    `, [type, startDate, endDate]);

    return rows;
};

const monitoringGeneralInfo = async (monitoring_id) => {
    const [rows] = await db.execute(`
        SELECT tm.*, 
                p.province_name, d.district_name, z.zone_name, s.school_name, 
                t.fname AS teacher_fname, t.lname AS teacher_lname, t.gender,
                m.fname AS monitor_fname, m.lname AS monitor_lname
          FROM teacher_monitorings tm
          LEFT JOIN provinces p ON tm.province_id = p.province_id
          LEFT JOIN districts d ON tm.district_id = d.district_id
          LEFT JOIN zones z ON tm.zone_id = z.zone_id
          LEFT JOIN schools s ON tm.school_id = s.school_id
          LEFT JOIN users t ON tm.teacher_id = t.user_id
          LEFT JOIN users m ON tm.monitor_id = m.user_id
          WHERE tm.monitoring_id = ?`,
        [monitoring_id])
    return rows
}

const monitoringDocuments = async (monitor_id) => {
    const [rows] = await db.execute("SELECT * FROM monitoring_documents WHERE monitoring_id = ?",
        [monitor_id])
    return rows
}

const monitoringDocument = async (monitoring_documents_id) => {
    const [rows] = await db.execute("SELECT * FROM monitoring_documents WHERE monitoring_documents_id = ?",
        [monitoring_documents_id])
    return rows
}


const monitoringRatings = async (monitoring_id) => {
    const [rows] = await db.execute("SELECT * FROM monitoring_ratings WHERE monitoring_id = ?",
        [monitoring_id])
    return rows
}


const getHistoricalReports = async (
    province_id,
    district_id,
    school_id,
    status = null
) => {
    let query = `
        SELECT 
            u.user_id,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname,
            u.fname AS teacherFname,
            u.lname AS teacherLname,
            s.school_id,
            s.school_name,
            m.visit_date, 
            m.performance_score,
            m.performance_band,
            m.performance_flag,
            m.resolution_status,
            m.recommendations,
            m.monitoring_id
        FROM teacher_monitorings m
        JOIN users u ON u.user_id = m.teacher_id
        JOIN users u2 ON u2.user_id = m.monitor_id
        JOIN schools s ON s.school_id = m.school_id
        JOIN districts d ON d.district_id = s.district_id
        WHERE 1=1
    `;

    const params = [];

    /* ---------- Filters ---------- */

    if (province_id) {
        query += ` AND d.province_id = ?`;
        params.push(province_id);
    }

    if (district_id) {
        query += ` AND s.district_id = ?`;
        params.push(district_id);
    }

    if (school_id) {
        query += ` AND s.school_id = ?`;
        params.push(school_id);
    }

    if (status && status !== 'all_reports') {
        query += ` AND m.resolution_status = ?`;
        params.push(status);
    }

    query += ` ORDER BY m.visit_date DESC`;

    const [rows] = await db.execute(query, params);
    return rows;
};


//delete beacuse it has been replaced by get historical reports
const schoolMonitoringReports = async (school_id, status) => {
    const [rows] = await db.execute(`
        SELECT 
            u.user_id,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname,
            u.fname AS teacherFname,
            u.lname AS teacherLname,
            s.school_id,
            s.school_name,
            m.visit_date, 
            m.performance_score,
            m.performance_band,
            m.performance_flag,
            m.resolution_status,
            m.recommendations,
            m.monitoring_id
        FROM teacher_monitorings m
        JOIN users u ON u.user_id = m.teacher_id
        JOIN users u2 ON u2.user_id = m.monitor_id
        JOIN schools s ON s.school_id = m.school_id
        WHERE s.school_id = ? AND m.resolution_status = ?
        ORDER BY visit_date DESC`,
        [school_id, status]);
    return rows;
};


const createCustomReport = async ({ name, criteria, filters }) => {
    const [result] = await db.execute(`
        INSERT INTO reports (report_name, report_criteria, filters)
        VALUES (?, ?, ?)`,
        [name, JSON.stringify(criteria), JSON.stringify(filters)]);

    return { id: result.insertId, name };
};

const countAllDistrictReports = async (district_id) => {
    const [rows] = await db.execute(
        `SELECT COUNT(monitoring_id) AS total_district_reports 
          FROM teacher_monitorings m
          JOIN schools s ON s.school_id = m.school_id 
          JOIN districts d ON d.district_id = s.district_id
          WHERE d.district_id = ?`,
        [district_id]
    );
    return rows;
};

const countAllSchoolReports = async (school_id) => {
    const [rows] = await db.execute(
        `SELECT COUNT(monitoring_id) AS total_school_reports 
          FROM teacher_monitorings m
          JOIN schools s ON s.school_id = m.school_id 
          JOIN districts d ON d.district_id = s.district_id
          WHERE s.school_id = ?`,
        [school_id]
    );
    return rows;
};

const countAllReports = async () => {
    const [rows] = await db.execute('SELECT COUNT(id) AS totalReport FROM teacher_monitorings');
    return rows;
};

const countActiveInterventionPlans = async () => {
    const [rows] = await db.execute(
        `
            SELECT COUNT(report_id) AS activeInterventionCases 
        FROM monitoring_schedule ms
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        WHERE ms.status != 'completed'
        AND ma.active = 1
    `);
    return rows;
};

const countSchoolActiveInterventionPlans = async (school_id) => {
    const [rows] = await db.execute(
        `  
            SELECT COUNT(report_id) AS activeInterventionCases 
                FROM monitoring_schedule ms
                JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
                JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
                WHERE ms.status != 'completed'
                AND ma.active = 1
                AND m.school_id = ?
    `, [school_id]);
    return rows;
};


const countFlaggedMonitoring = async (district_id) => {
    const [rows] = await db.execute(
        `SELECT COUNT(m.monitoring_id) AS flaggedPerformance
         FROM teacher_monitorings m
         WHERE m.district_id = ?
           AND m.resolution_status = ?
           AND m.performance_score < 70`,
        [district_id, 'awaiting_followup']
    );
    return rows;
};

const countDistrictMonitoringTopPerformers = async (district_id) => {
    const [rows] = await db.execute(
        `
            SELECT COUNT(tm.monitoring_id) AS topPerformers
         FROM teacher_monitorings tm
         WHERE tm.district_id = ? 
         AND tm.resolution_status IN (?, ?)
          
        `, [district_id, 'completed', 'resolved']);
    return rows;
};



const countFlaggedSchoolMonitoring = async (school_id) => {
    const [rows] = await db.execute(
        `SELECT COUNT(m.monitoring_id) AS flaggedPerformance
         FROM teacher_monitorings m
         WHERE m.school_id = ?
           AND m.resolution_status IN (?, ?)
           AND m.performance_score < 70
           AND NOT EXISTS (
               SELECT 1 
               FROM monitoring_schedule ms
               JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
               WHERE ms.report_id = m.monitoring_id
                 AND ms.status != ?
                 AND ma.active = 1
           )`,
        [school_id, 'awaiting_followup', 'escalated', 'completed']
    );
    return rows;
};



const countSchoolMonitoringTopPerformers = async (school_id) => {
    const [rows] = await db.execute(
        `SELECT COUNT(m.monitoring_id) AS topPerformers
         FROM teacher_monitorings m
         WHERE m.school_id = ?
           AND m.resolution_status IN (?, ?)
          `,
        [school_id, 'completed', 'resolved']
    );
    return rows;
};


const countUnMonitoredDistrictTeachers = async (district_id) => {
    const [rows] = await db.execute(
        `SELECT 
            COUNT(u.user_id) AS unmonitoredTeachers
        FROM users u
        INNER JOIN roles r 
            ON r.role_id = u.role_id
        INNER JOIN role_categories rc 
            ON rc.category_id = r.category_id
        WHERE 
            u.district_id = ?
            AND rc.category_name <> ?
            AND r.role_name <> ?
            AND NOT EXISTS (
                SELECT 1
                FROM teacher_monitorings tm
                WHERE tm.teacher_id = u.user_id
            )
          `,
        [district_id, 'DISTRICT', 'School Admin']
    );
    return rows;
};


const countUnMonitoredSchoolTeachers = async (school_id) => {
    const [rows] = await db.execute(
        `SELECT 
            COUNT(u.user_id) AS unmonitoredTeachers
        FROM users u
        INNER JOIN roles r 
            ON r.role_id = u.role_id
        INNER JOIN role_categories rc 
            ON rc.category_id = r.category_id
        WHERE 
            u.school_id = ?
            AND rc.category_name <> ?
            AND r.role_name <> ?
            AND NOT EXISTS (
                SELECT 1
                FROM teacher_monitorings tm
                WHERE tm.teacher_id = u.user_id
            )
          `,
        [school_id, 'DISTRICT', 'School Admin']
    );
    return rows;
};


const getUnMonitoredDistrictTeachers = async (district_id) => {
    const [rows] = await db.execute(
        `SELECT 
            u.user_id,
            u.fname,
            u.lname,
            u.username,
            u.email,
            r.role_name,
            rc.category_name
        FROM users u
        INNER JOIN roles r 
            ON r.role_id = u.role_id
        INNER JOIN role_categories rc 
            ON rc.category_id = r.category_id
        WHERE 
            u.district_id = ?
            AND rc.category_name <> ?
            AND r.role_name <> ?
          `,
        [district_id, 'DISTRICT', 'School Admin']
    );
    return rows;
};


const getInterventions = async (district_id) => {
    const [rows] = await db.execute(
        `SELECT  
            s.district_id,
            s.school_id,
            s.school_name,
            u.user_id AS teacher_id,
            u.fname AS teacher_fname,
            u.lname AS teacher_lname,
            u.email AS teacher_email,
            m.monitoring_id,
            m.monitor_id,
            u2.user_id AS admin_id,
            u2.fname AS officer_fname,
            u2.lname AS officer_lname,
            m.performance_score,
            m.recommendations AS comments,
            m.resolution_status
        FROM teacher_monitorings m
        JOIN schools s 
            ON s.school_id = m.school_id
        JOIN school_admins sa 
            ON sa.school_id = m.school_id
        JOIN users u 
            ON u.user_id = m.teacher_id
        JOIN users u2 
            ON u2.user_id = sa.user_id
        JOIN roles r 
            ON r.role_id = u2.role_id
        WHERE m.performance_score < 70
        AND m.district_id = ?
        AND m.resolution_status = ?
        `, [district_id, 'awaiting_followup']);
    return rows;
}


const getSchoolInterventions = async (school_id) => {
    const [rows] = await db.execute(`
SELECT  
            s.school_id,
            s.school_name,
            u.user_id AS teacher_id,
            u.fname AS teacher_fname,
            u.lname AS teacher_lname,
            u.email AS teacher_email,
            m.monitoring_id,
            m.monitor_id,
            u2.user_id AS admin_id,
            u2.fname AS officer_fname,
            u2.lname AS officer_lname,
            m.recommendations AS comments
        FROM teacher_monitorings m
        JOIN schools s 
            ON s.school_id = m.school_id
        JOIN users u 
            ON u.user_id = m.teacher_id
        JOIN users u2 
            ON u2.school_id = s.school_id
        JOIN roles r 
            ON r.role_id = u2.role_id
        WHERE s.school_id = ?
        AND m.performance_score < 70
        AND r.role_name = ?
        AND m.resolution_status = ?
        `,
        [school_id, 'School Admin', 'awaiting_followup']);
    return rows;
}


const monitoringReportById = async (report_id) => {
    const [rows] = await db.execute(`
      SELECT  
        s.school_id,
        s.school_name,
        u.fname,
        u.lname,
        u.email,
        m.teacher_id,
        m.monitoring_id,
        m.monitor_id,
        m.performance_score,
        u2.fname AS officer_fname,
        u2.lname AS officer_lname,
        m.weaknesses,
        m.recommendations AS comments
      FROM 
        teacher_monitorings m
      JOIN schools s ON s.school_id = m.school_id
      JOIN users u ON u.user_id = m.teacher_id
      JOIN users u2 ON u2.user_id = m.monitor_id
      WHERE 
        performance_score < 70
        AND m.monitoring_id = ?
      ORDER BY s.school_name ASC
    `, [report_id]);
    return rows;
}

const GetTeacherMonitoringReportById = async (report_id) => {
    const [rows] = await db.execute(`
      SELECT  
        s.school_id,
        s.school_name,
        u.fname,
        u.lname,
        u.email,
        m.teacher_id,
        m.district_id,
        m.monitoring_id,
        m.monitor_id,
        m.performance_score,
        u2.fname AS officer_fname,
        u2.lname AS officer_lname,
        m.weaknesses,
        m.recommendations AS comments
      FROM 
        teacher_monitorings m
      JOIN schools s ON s.school_id = m.school_id
      JOIN users u ON u.user_id = m.teacher_id
      JOIN users u2 ON u2.user_id = m.monitor_id
      WHERE m.monitoring_id = ?
      ORDER BY s.school_name ASC
    `, [report_id]);
    return rows;
}


const saveinterventionPlans = async (schedule_type, school_id, teacher_id, report_id, scheduled_date, scheduled_time, focus_area, notes, created_by, connection) => {
    const [result] = await (connection || db).execute(
        `INSERT INTO monitoring_schedule
      (schedule_type,school_id,	teacher_id,	report_id,	scheduled_date,	scheduled_time,	monitoring_focus,	notes,	created_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [schedule_type, school_id, teacher_id, report_id, scheduled_date, scheduled_time, focus_area, notes, created_by]
    );
    return result
}

const updateMonitoringAssignments = async (schedule_id, connection) => {
    const [results] = await (connection || db).execute(`
        UPDATE monitoring_assignments SET active = ?
       WHERE schedule_id = ? AND active = ?
        `, [0, schedule_id, 1])
    return results;
}


/////////////////////new//////////////////////////////////////////////////////////////////////////////////
const saveMonitoringAssignments = async (schedule_id, monitor_id, created_by, connection) => {
    const [results] = await (connection || db).execute(`
        INSERT INTO monitoring_assignments (schedule_id, monitor_id, created_by)
        VALUES(?, ?, ?)
        `, [schedule_id, monitor_id, created_by])
    return results;
}

//test function to check from monitorng schedule
const getInterventionPlansByReportId = async (report_id) => {
    const [results] = await db.execute(`SELECT ip.*,
                    u2.fname AS monitor_fname,
                    u2.lname AS monitor_lname,
                    u.fname AS teacher_fname,
                    u.lname AS teacher_lname,
                    s.school_name
                FROM monitoring_schedule ip
                JOIN monitoring_assignments ma ON ma.schedule_id = ip.schedule_id
                JOIN schools s ON s.school_id = ip.school_id
                JOIN users u2 ON u2.user_id = ma.monitor_id
                JOIN teacher_monitorings m ON m.monitoring_id = ip.report_id
                JOIN users u ON u.user_id = ip.teacher_id
                WHERE ip.report_id = ?
                AND m.resolution_status = ?
                AND ma.active = ?
                `, [report_id, 'awaiting_followup', 1]);
    return results;
}


const getSchoolInterventionPlans = async (school_id) => {
    const [results] = await db.execute(`
                SELECT 
                    ms.*,
                    u2.fname AS monitor_fname,
                    u2.lname AS monitor_lname,
                    u.fname AS teacher_fname,
                    u.lname AS teacher_lname,
                    s.school_name
                FROM monitoring_schedule ms
                JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
                JOIN schools s ON s.school_id = ms.school_id                
                JOIN users u2 ON u2.user_id = ma.monitor_id
                JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
                JOIN users u ON u.user_id = ms.teacher_id
                WHERE ms.school_id = ?`, [school_id])
    return results;
}

const getSActivechoolInterventionPlans = async (school_id) => {
    const [results] = await db.execute(`
                SELECT 
                    ms.*,
                    u2.fname AS monitor_fname,
                    u2.lname AS monitor_lname,
                    u.fname AS teacher_fname,
                    u.lname AS teacher_lname,
                    s.school_name
                FROM monitoring_schedule ms
                JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
                JOIN schools s ON s.school_id = ms.school_id                
                JOIN users u2 ON u2.user_id = ma.monitor_id
                JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
                JOIN users u ON u.user_id = ms.teacher_id
                WHERE ms.school_id = ? AND ms.status <> ?`, [school_id, 'completed'])
    return results;
}

const getDistrictInterventionPlans = async (district_id) => {
    const [results] = await db.execute(`
        SELECT 				
                    ms.*,
                    u2.fname AS monitor_fname,
                    u2.lname AS monitor_lname,
                    u.fname AS teacher_fname,
                    u.lname AS teacher_lname,
                    s.school_name
                FROM monitoring_schedule ms
                JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
                JOIN schools s ON s.school_id = ms.school_id                
                JOIN users u2 ON u2.user_id = ma.monitor_id
                JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
                JOIN users u ON u.user_id = ms.teacher_id
                WHERE s.district_id = ?
                AND ma.active = ?
                `, [district_id, 1])
    return results;
}

//fix to filter by distrcit ID if DESO
const getInterventionPlansByStatus = async (status) => {
    const [results] = await db.execute(`
        SELECT ms.*,
               u2.fname AS monitor_fname,
               u2.lname AS monitor_lname,
               u.fname AS teacher_fname,
               u.lname AS teacher_lname,
               s.school_name
        FROM monitoring_schedule ms
        JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        JOIN assignment_types ast ON ast.assignment_types_id = ms.schedule_type
        JOIN schools s ON s.school_id = ms.school_id
        JOIN users u2 ON u2.user_id = ma.monitor_id
        JOIN users u ON u.user_id = ms.teacher_id
        WHERE ms.status = ?
        AND ast.assignment_type_name = ?
    `, [status, 'intervention monitoring']);
    return results;
};


const filteredPlans = async (status = null) => {
    let query = `
        SELECT 
            ip.plan_id,
            ip.report_id,
            m.monitor_id,
            m.teacher_id,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname,
            u.fname AS teacher_fname,
            u.lname AS teacher_lname,
            s.school_name,
            ip.problem_areas,
            ip.strategies,
            ip.expected_outcomes,
            ip.monitoring_schedule,
            ip.target_completion_date,
            ia.status AS assignment_status,
            ip.status,
            ip.created_by,
            ip.created_at
        FROM monitoring_schedule ip
        JOIN teacher_monitorings m ON m.monitoring_id = ip.report_id
        JOIN schools s ON s.school_id = m.school_id
        JOIN users u ON u.user_id = m.teacher_id
        JOIN users u2 ON u2.user_id = m.monitor_id
        LEFT JOIN intervention_assignments ia 
            ON ip.plan_id = ia.plan_id        
    `;

    let params = [];

    if (status !== null) {
        query += ` WHERE ia.status = ?`;
        params.push(status);
    } else {
        query += `WHERE ia.status IS NULL`
    }

    const [results] = await db.execute(query, params);
    return results;
};


const assignedPlans = async (user_id) => {
    const [results] = await db.execute(`
        SELECT ms.*,
                    u2.fname AS monitor_fname,
                    u2.lname AS monitor_lname,
                    u.fname AS teacher_fname,
                    u.lname AS teacher_lname,
                    s.school_name,
                    ma.active
                FROM monitoring_schedule ms
                JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
                JOIN teacher_monitorings tm ON tm.monitoring_id = ms.report_id
                JOIN assignment_types ast ON ast.assignment_types_id = ms.schedule_type
                JOIN schools s ON s.school_id = ms.school_id
                JOIN users u2 ON u2.user_id = ma.monitor_id
                LEFT JOIN users u ON u.user_id = ms.teacher_id
                LEFT JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
                WHERE ma.active = ?
                AND ma.monitor_id = ?
                AND ast.assignment_type_name = ?
    `, [1, user_id, 'intervention monitoring'])
    return results;
};


const completedAssignedPlans = async (user_id) => {
    const [results] = await db.execute(`
    SELECT ms.*,
                    u2.fname AS monitor_fname,
                    u2.lname AS monitor_lname,
                    u.fname AS teacher_fname,
                    u.lname AS teacher_lname,
                    s.school_name,
                    ma.active
                FROM monitoring_schedule ms
                JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
                JOIN teacher_monitorings tm ON tm.monitoring_id = ms.report_id
                JOIN assignment_types ast ON ast.assignment_types_id = ms.schedule_type
                JOIN schools s ON s.school_id = ms.school_id
                JOIN users u2 ON u2.user_id = ma.monitor_id
                LEFT JOIN users u ON u.user_id = ms.teacher_id
                LEFT JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
                WHERE ma.active = ?
                AND ma.monitor_id = ?
                AND ast.assignment_type_name = ?
                AND ms.status = ?
    `, [0, user_id, 'intervention monitoring', 'completed'])
    return results;
};


const interventionMonitoringRoundNumber = async (report_id, connection) => {
    const [results] = await (connection || db).execute(`
            SELECT MAX(monitoring_round) AS max_round FROM intervention_monitoring WHERE report_id = ?;
        `, [report_id]
    )
    return results;
}

const update_resolution_status = async (monitoringId, resolution_status, connection) => {
    await (connection || db).query(
        `UPDATE teacher_monitorings 
       SET resolution_status = ?
       WHERE monitoring_id = ?`,
        [resolution_status, monitoringId]
    );
}

const getInterventionPlanByPlanId = async (plan_id) => {
    let query = `SELECT 
            ms.report_id,
            s.district_id,
            s.school_id,
            s.school_name,
            ms.monitoring_focus,
            ms.notes,
            ms.scheduled_date,
            ms.schedule_id,
            ms.created_at,
            ms.created_by,
            ms.status,
            m.performance_score,
            m.performance_band,
            u.user_id AS teacher_id,
            u.fname AS teacher_fname,
            u.lname AS teacher_lname,
            u2.user_id AS monitor_id,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname
        FROM monitoring_schedule ms
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        JOIN users u2 ON u2.user_id = ma.monitor_id
        JOIN schools s ON s.school_id = ms.school_id
        LEFT JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
        LEFT JOIN users u ON u.user_id = m.teacher_id 
        WHERE ms.schedule_id = ?`;
    let values = plan_id;
    const [results] = await db.execute(query, [values]);
    return results;
}

const getInterventionMonitoring = async (schedule_id) => {
    let query = `SELECT 
            ms.report_id,
            s.district_id,
            s.school_id,
            s.school_name,
            ms.monitoring_focus,
            ms.notes,
            ms.scheduled_date,
            ms.schedule_id,
            ms.created_at,
            ms.created_by,
            ms.status,
            m.performance_score,
            m.performance_band,
            u.user_id AS teacher_id,
            u.fname AS teacher_fname,
            u.lname AS teacher_lname,
            u2.user_id AS monitor_id,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname
        FROM monitoring_schedule ms
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        JOIN users u2 ON u2.user_id = ma.monitor_id
        JOIN schools s ON s.school_id = ms.school_id
        LEFT JOIN teacher_monitorings m ON m.monitoring_id = ms.report_id
        LEFT JOIN users u ON u.user_id = m.teacher_id 
        WHERE ms.schedule_id = ?`;
    let values = schedule_id;
    const [results] = await db.execute(query, [values]);
    return results;
}

const interventionMonitoring = async (
    plan_id,
    report_id,
    newRound,
    monitor_id,
    progress_score,
    evidence,
    comments,
    next_steps,
    monitoring_date,
    connection // Add connection parameter for transactions
) => {
    const [results] = await (connection || db).execute(
        `INSERT INTO intervention_monitoring
        (schedule_id, report_id, monitoring_round, monitored_by, progress_score, evidence, comments, next_steps, monitoring_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [plan_id, report_id, newRound, monitor_id, progress_score, evidence, comments, next_steps, monitoring_date]
    );
    return results;
};

const getInterventionMonitoringReport = async (school_id) => {
    let query = `
    SELECT
			tm.*,     
            im.intervention_monitoring_id,       
			im.monitoring_round,
            im.schedule_id,
            im.report_id,
            im.monitored_by,
            im.progress_score,
            im.evidence,
            im.comments,
            im.next_steps,
            im.monitoring_date,
            u.fname AS teacherFname,
            u.lname AS teacherLname,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname,
            u3.fname AS first_monitor_fname,
            u3.lname AS first_monitor_lname,
            s.school_name
		FROM intervention_monitoring im   
        JOIN monitoring_schedule ms ON ms.schedule_id = im.schedule_id
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        JOIN schools s ON s.school_id = ms.school_id
        JOIN users u ON u.user_id = ms.teacher_id
        JOIN users u2 ON u2.user_id = ma.monitor_id
        JOIN teacher_monitorings tm ON tm.monitoring_id = ms.report_id
        JOIN users u3 ON u3.user_id = tm.monitor_id
        WHERE ms.school_id = ?
        ORDER BY im.monitoring_round
        `;
    let values = school_id;
    const [results] = await db.execute(query, [values]);
    return results;
}

const getDistrictInterventionMonitoringReport = async (district_id) => {
    let query = `
    SELECT
			tm.*,     
            im.intervention_monitoring_id,       
			im.monitoring_round,
            im.schedule_id,
            im.report_id,
            im.monitored_by,
            im.progress_score,
            im.evidence,
            im.comments,
            im.next_steps,
            im.monitoring_date,
            u.fname AS teacherFname,
            u.lname AS teacherLname,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname,
            u3.fname AS first_monitor_fname,
            u3.lname AS first_monitor_lname,
            s.school_name
		FROM intervention_monitoring im   
        JOIN monitoring_schedule ms ON ms.schedule_id = im.schedule_id
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        JOIN schools s ON s.school_id = ms.school_id
        JOIN users u ON u.user_id = ms.teacher_id
        JOIN users u2 ON u2.user_id = ma.monitor_id
        JOIN teacher_monitorings tm ON tm.monitoring_id = ms.report_id
        JOIN users u3 ON u3.user_id = tm.monitor_id
        WHERE s.district_id = ?
        ORDER BY im.monitoring_round
        `;
    let values = district_id;
    const [results] = await db.execute(query, [values]);
    return results;
}

const getInterventionMonitoringReportById = async (intervention_monitoring_id) => {
    const [results] = await db.execute(`
    SELECT
			tm.*,     
            im.intervention_monitoring_id,       
			im.monitoring_round,
            im.schedule_id,
            im.report_id,
            im.monitored_by,
            im.progress_score,
            im.evidence,
            im.comments,
            im.next_steps,
            im.monitoring_date,
            im.created_at AS report_date,
            u.fname AS teacher_fname,
            u.lname AS teacher_lname,
            u.gender,
            u2.fname AS monitor_fname,
            u2.lname AS monitor_lname,
            u3.fname AS first_monitor_fname,
            u3.lname AS first_monitor_lname,
            s.school_name,
            z.zone_name,
            d.district_name,
            p.province_name
		FROM intervention_monitoring im   
        JOIN monitoring_schedule ms ON ms.schedule_id = im.schedule_id
        JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
        JOIN schools s ON s.school_id = ms.school_id
        JOIN zones z ON s.zone_id = z.zone_id
        JOIN districts d ON d.district_id = z.district_id
        JOIN provinces p ON p.province_id = d.province_id
        JOIN users u ON u.user_id = ms.teacher_id
        JOIN users u2 ON u2.user_id = ma.monitor_id
        JOIN teacher_monitorings tm ON tm.monitoring_id = ms.report_id
        JOIN users u3 ON u3.user_id = tm.monitor_id
        WHERE intervention_monitoring_id = ?
        `, [intervention_monitoring_id])
    return results;
}

const getDistrictMonitors = async (district_id) => {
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
        d.district_id,
        d.district_name,
        p.province_id,
        p.province_name
        FROM users u 
        JOIN roles r ON u.role_id = r.role_id 
        JOIN role_categories rc ON r.category_id = rc.category_id 
        JOIN provinces p ON p.province_id = u.province_id
        JOIN districts d ON d.district_id = u.district_id
        WHERE d.district_id = ?
        AND 
        	r.role_name = 'DESO'
        	OR r.role_name = 'ESO GI'
            OR r.role_name = 'ESO ODL'
            OR r.role_name = 'ESO SPECIAL'`,
        [district_id]
    )
    return rows;
}


const sendInterventionEmail = async (teacher_id, connection) => {
    const [rows] = await (connection || db).execute(`
    SELECT 
    t.user_id,
    t.fname,
    t.lname,
    r.role_name AS teacher_role,
    t.email AS teacher_email,
    s.email AS supervisor_email
FROM users t
JOIN roles r ON r.role_id = t.role_id
JOIN users s ON s.school_id = t.school_id
JOIN roles r2 ON r2.role_id = s.role_id
WHERE t.user_id = ?
  AND r2.role_name = 'School Admin'`,
        [teacher_id]);
    return rows;
}


module.exports = {
    getAttendanceData,
    generateStandardReport,
    getHistoricalReports,
    createCustomReport,
    countAllDistrictReports,
    countAllSchoolReports,
    countAllReports,
    countUnMonitoredDistrictTeachers,
    countUnMonitoredSchoolTeachers,
    getUnMonitoredDistrictTeachers,
    getInterventions,
    getSchoolInterventions,
    monitoringReportById,
    saveinterventionPlans,
    getInterventionPlansByReportId,
    getSchoolInterventionPlans,
    getInterventionPlansByStatus,
    getInterventionMonitoring,
    getInterventionMonitoringReport,
    getDistrictInterventionMonitoringReport,
    getInterventionPlanByPlanId,
    sendInterventionEmail,
    interventionMonitoring,
    countActiveInterventionPlans,
    countSchoolActiveInterventionPlans,
    countFlaggedMonitoring,
    countFlaggedSchoolMonitoring,
    countDistrictMonitoringTopPerformers,
    countSchoolMonitoringTopPerformers,
    interventionMonitoringRoundNumber,
    getDistrictMonitors,
    saveMonitoringAssignments,
    updateMonitoringAssignments,
    filteredPlans,
    schoolMonitoringReports,
    assignedPlans,
    completedAssignedPlans,
    monitoringDocuments,
    monitoringDocument,
    GetTeacherMonitoringReportById,
    monitoringRatings,
    monitoringGeneralInfo,
    getDistrictInterventionPlans,
    update_resolution_status,
    getSActivechoolInterventionPlans,
    getInterventionMonitoringReportById
};






