const { body, query, param } = require('express-validator');

exports.assignmentsValidator = () => {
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

    body('scheduled_time')
      .notEmpty()
      .withMessage('Schedule type can not be empty')
      .trim()
      .escape(),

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
  ];
};


exports.updateValidator = () => {
  return [
    body('monitor_id')
      .isInt().withMessage('Monitor ID must be a number')
      .toInt(),

    body('school_id')
      .isInt().withMessage('school ID must be a number')
      .toInt()
      .trim()
      .escape(),

    body('assignment_type')
      .isInt()
      .withMessage('School ID must be a number')
      .toInt(),

    body('priority')
      .isInt().withMessage('School ID must be a number')
      .toInt(),

    body('assigned_by')
      .isInt().withMessage('Teacher ID must be a number')
      .toInt()
      .trim()
      .escape(),

    body('end_date')
      .notEmpty()
      .isISO8601().withMessage('end date date must be a valid date')
      .toDate(),

    body('assignmentId')
      .isInt().withMessage('Teacher ID must be a number')
      .toInt()
      .trim()
      .escape(),
  ];
};


exports.rescheduleValidator = () => {
  return [
    body('resolution_details')
      .notEmpty().withMessage('Notes are required')
      .trim()
      .escape(),

    body('newDate')
      .notEmpty()
      .isISO8601().withMessage('Scheduled date must be a valid date')
      .toDate(),

    body('newTime')
      .notEmpty()
      .withMessage('Schedule type can not be empty')
      .trim()
      .escape()
  ];
};

exports.idValidator = () => {
  return [
    param('id')
      .isInt().withMessage('Report ID must be a number')
      .toInt()
      .trim()
      .escape(),
  ];
};

exports.schedule_idValidator = () => {
  return [
    param('schedule_id')
      .isInt().withMessage('schedule ID must be a number')
      .toInt()
      .trim()
      .escape(),
  ];
};

exports.school_idValidator = () => {
  return [
    param('school_id')
      .isInt().withMessage('Report ID must be a number')
      .toInt()
      .trim()
      .escape()
  ];
};


exports.assignmentsFiltersValidator = () => {
  return [
    query("monitor_id")
      .isInt({ min: 1 })
      .withMessage("Invalid monitor_id")
      .toInt(),

    query("school_id")
      .isInt({ min: 1 })
      .withMessage("Invalid school_id")
      .toInt(),

    query("is_current")
      .isInt({ min: 0, max: 1 })
      .withMessage("is_current must be 0 or 1")
      .toInt()
  ]
}


exports.cancelValidator = () => {
  return [
    body('reason')
      .notEmpty().withMessage('reason for cancellation is required')
      .trim()
      .escape(),

    body('user_id')
      .isInt({ min: 1 })
      .withMessage("Invalid user ID")
      .toInt()
  ]
}