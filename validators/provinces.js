const { body, param } = require('express-validator');

exports.saveProvince = () => {
  return [
    body('province_name')
      .isLength({ min: 4, max: 30 })
      .withMessage('province name must be between 4 to 30 characters')
      .notEmpty()
      .trim()
      .escape(),

    body('province_code')
      .notEmpty()
      .trim()
      .escape()
  ];
};


exports.updateProvince = () => {
  return [
    // Province
    body('province_id') 
      .notEmpty().withMessage('province is required')
      .trim()
      .escape(),

    body('province_name')
      .isLength({ min: 4, max: 30 })
      .withMessage('province name must be between 4 to 30 characters')
      .notEmpty()
      .trim()
      .escape(),

    body('province_code')
      .notEmpty()
      .trim()
      .escape()
  ];
};

exports.idValidator = () => {
  return [
    param('id')
      .notEmpty().withMessage('district is required')
      .trim()
      .escape()
  ]
}