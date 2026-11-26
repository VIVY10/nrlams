const schedule = require('node-schedule');
const db = require('../config/dbConfig');
const { sendEmail } = require('./emailService'); // adjust path as needed
const logger = require('../utils/logger');

async function markMissedSchedules() {
    const conn = await db.getConnection();
    try {
        // Step 1: Find overdue schedules (5 minutes grace period)
        const [missedSchedules] = await conn.execute(
            `
            SELECT
                ms.schedule_id,
                ms.scheduled_date,
                ms.scheduled_time,
                u.user_id,
                u.fname,
                u.lname,
                u.email
            FROM monitoring_schedule ms
            JOIN monitoring_assignments ma ON ma.schedule_id = ms.schedule_id
            JOIN users u ON u.user_id = ma.monitor_id
            WHERE TIMESTAMP(ms.scheduled_date, ms.scheduled_time) < (NOW() - INTERVAL 30 MINUTE)
            AND ms.status IN ('scheduled', 'in progress')
            `
        );

        if (missedSchedules.length === 0) {
            logger.log(`warn`, `[${new Date().toISOString()}] No missed schedules found.`);
            return;
        }

        // Step 2: Build placeholders for IDs
        const ids = missedSchedules.map(s => s.schedule_id);
        const placeholders = ids.map(() => "?").join(",");

        await conn.execute(
            `
            UPDATE monitoring_schedule
            SET status = 'missed'
            WHERE schedule_id IN (${placeholders})
            `,
            ids
        );

        logger.log(`info`, `[${new Date().toISOString()}] Marked ${ids.length} schedules as Missed.`);

        // Step 3: Send notifications in parallel (async)
        await Promise.all(
            missedSchedules.map(schedule => notifyUserMissed(schedule))
        );

        logger.log(`info`, `[${new Date().toISOString()}] Notifications sent.`);

    } catch (err) {
        logger.log("error", "Error marking missed schedules", err);
    } finally {
        conn.release();
    }
}

// Example notification function
async function notifyUserMissed(schedule) {
    logger.log(`warn`, `⚠ Schedule NO. ${schedule.schedule_id} missed (User: ${schedule.user_id}) Email: ${schedule.email}`);

    const subject = 'Missed Schedule';
    const html = `
        <p>Dear ${schedule.fname} ${schedule.lname},</p>
        <p>you have missed a monitoring scheduled on ${schedule.scheduled_date} at ${schedule.scheduled_time}</p>
        <p><strong>Status:</strong> ${schedule.status}</p>
        <p>Regards,<br/>District Standards Team</p>
      `;

    try {
        await sendEmail(
            schedule.email,
            subject,
            html
        );
        logger.log('info', 'Notification email sent successfully.');
    } catch (emailError) {
        logger.log('error', 'Email failed but database operations succeeded:', emailError);
    }
}

// Run job every minute
const job = schedule.scheduleJob('0 */30 * * * *', function () {
    markMissedSchedules();
});