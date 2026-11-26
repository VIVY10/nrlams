const { body, param } = require('express-validator');

exports.idValidator = () => {
    return [
        param('id')
            .notEmpty().withMessage('ID is required')
            .trim()
            .escape()
    ]
}

exports.saveRole = () => {
  return [
    // Province
    body('category_id')
      .notEmpty().withMessage('role is required')
      .trim()
      .escape(),

    // District Name
    body('role_name')
      .notEmpty().withMessage('role name is required')
      .isLength({ min: 4, max: 30 })
      .withMessage('District name must be between 4 to 30 characters')
      .trim()
  ];
};


exports.roleCategoryNameValidator = () => {
  return [
    // category name Name
    body('category_name')
      .notEmpty().withMessage('role name is required')
      .isLength({ min: 4, max: 30 })
      .withMessage('District name must be between 4 to 30 characters')
      .trim()
  ];
};