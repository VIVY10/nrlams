const { body, param } = require('express-validator');

exports.saveSchool = () => {
  return [
    // school Name
    body('school_name')
      .notEmpty().withMessage('school name is required')
      .isLength({ min: 4, max: 100 })
      .withMessage('school name must be between 4 to 100 characters')
      .trim(),

    // school Code
    body('school_code')
      .optional()
      // .matches(/^[A-Za-z0-9\-]+$/)
      // .withMessage('school code can only contain letters, numbers, and dashes')
      .trim(),

    // district
    body('district_id')
      .notEmpty().withMessage('district is required')
      .trim()
      .isInt()
      .escape(),

    // zone
    body('zone_id')
      .notEmpty().withMessage('zone is required')
      .isInt()
      .trim()
      .escape()
  ]
};

exports.updateSchool = () => {
  return [
    // school Name
    body('school_name')
      .notEmpty().withMessage('school name is required')
      .isLength({ min: 4, max: 100 })
      .withMessage('school name must be between 4 to 100 characters')
      .trim(),

    // school Code
    body('school_code')
      .optional()
      // .matches(/^[A-Za-z0-9\-]+$/)
      // .withMessage('school code can only contain letters, numbers, and dashes')
      .trim(),

    // district
    body('school_id')
      .notEmpty().withMessage('school is required')
      .trim()
      .isInt()
      .escape()
  ]
};

exports.idValidator = () => {
  return [
    param('id')
      .notEmpty().withMessage('ID is required')
      .trim()
      .isInt()
      .escape()
  ]
};


exports.schoolIdValidator = () => {
  return [
    // district
    body('school_id')
      .notEmpty().withMessage('district is required')
      .trim()
      .isInt()
      .escape()
  ]
};


exports.zoneIdValidator = () => {
  return [
    // zone
    param('zone_id')
      .notEmpty().withMessage('zone is required')
      .isInt()
      .trim()
      .escape()
  ]
};