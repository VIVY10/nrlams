const { body, param, query } = require('express-validator');

exports.saveZone = () => {
  return [
    body('zone_name')
      .isLength({ min: 4, max: 30 })
      .withMessage('Zone name must be between 4 to 30 characters')
      .notEmpty()
      .trim()
      .escape(),

    body('district_id')
      .notEmpty()
      .trim()
      .escape()
  ];
};

exports.editZone = () => {
  return [
    body('zone_name')
      .isLength({ min: 4, max: 30 })
      .withMessage('Zone name must be between 4 to 30 characters')
      .notEmpty()
      .trim()
      .escape(),

    body('zone_id')
      .notEmpty()
      .trim()
      .escape()
  ];
};

exports.idValidator = () => {
  return [
    param('id')
      .notEmpty()
      .trim()
      .escape()
  ];
};
 
exports.districtIdValidator = () => {
  return [
    param('district_id')
      .notEmpty()
      .trim()
      .escape()
  ];
};