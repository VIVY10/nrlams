const { body, query, param } = require('express-validator');

exports.saveinterventionplanValidator = () => {
    return [
        body('school_id')
            .isInt().withMessage('School ID must be a number')
            .toInt(),

        body('focus_area')
            .notEmpty().withMessage('Focus area is required')
            .trim()
            .escape(),

        body('notes')
            .notEmpty().withMessage('Notes are required')
            .trim()
            .escape(),

        body('scheduled_date')
            .notEmpty()
            .isISO8601().withMessage('Scheduled date must be a valid date')
            .toDate(),

        body('monitor_id')
            .isInt().withMessage('Monitor ID must be a number')
            .toInt(),

        body('schedule_type')
            .notEmpty()
            .withMessage('Schedule type can not be empty')
            .toInt(),
        body('teacher_id')
            .optional()
            .isInt().withMessage('Teacher ID must be a number')
            .toInt()
            .trim()
            .escape(),

        body('report_id')
            .optional()
            .isInt().withMessage('Report ID must be a number')
            .toInt()
            .trim()
            .escape(),

        body('scheduled_time')
            .notEmpty().withMessage('Scheduled time is required')
            .trim()
            .escape()

    ];
};


exports.assignmentReviewerValidator = () => {
    return [

        body('schedule_id')
            .isInt().withMessage('Monitor ID must be a number')
            .toInt(),


        body('monitor_id')
            .isInt().withMessage('Monitor ID must be a number')
            .toInt(),

        body('scheduled_date')
            .notEmpty()
            .isISO8601().withMessage('Scheduled date must be a valid date')
            .toDate(),

        body('scheduled_time')
            .notEmpty().withMessage('Scheduled time is required')
            .matches(/^([0-1]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
            .withMessage('Scheduled time must be in HH:mm:ss format (24-hour)'),

    ];
};


exports.interventionMonitoringValidator = () => {
    return [
        body('report_id')
            .isInt().withMessage('Report ID must be a number')
            .toInt()
            .trim()
            .escape(),

        body('plan_id')
            .isInt().withMessage('plan  ID must be a number')
            .toInt()
            .trim()
            .escape(),

    ];
};

exports.planIdValidator = () => {
    return [
        param('plan_id')
            .isInt().withMessage('plan  ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};

exports.scheduleIdValidator = () => {
    return [
        param('schedule_id')
            .isInt().withMessage('schedule  ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};

exports.monitoringIdValidator = () => {
    return [
        param('monitoring_id')
            .isInt().withMessage('monitoring ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};

exports.monitoringIdValidator2 = () => {
    return [
        param('monitoringId')
            .isInt().withMessage('monitoring ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};

exports.userIdValidator = () => {
    return [
        param('userId')
            .isInt().withMessage('monitoring ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};

exports.monitoringDocumentIdValidator = () => {
    return [
        param('monitoring_documents_id')
            .isInt().withMessage('monitoring Document ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};


exports.monitoringReportIdValidator = () => {
    return [
        param('report_id')
            .isInt().withMessage('monitoring Report ID must be a number')
            .toInt()
            .trim()
            .escape()

    ];
};

exports.monitoringStatusValidator = () => {
    return [
        param('status')
            .notEmpty().withMessage('status is required')
            .trim()
            .escape(),

    ];
};