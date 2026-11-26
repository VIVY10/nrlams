const { body, param } = require('express-validator');

// Password validation function
function isValidPassword(password) {
  //  password validation logic
  // Minimum 8 characters, at least one uppercase letter, one lowercase letter, one number and one special character
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  return passwordRegex.test(password);
}

exports.registerUsers = () => {
  return [
    body('username')
      .isLength({ min: 5, max: 30 })
      .withMessage('Username must be between 5 to 30 characters')
      .notEmpty()
      .trim()
      .escape(),

    body('email')
      .notEmpty()
      .normalizeEmail()
      .isEmail()
      .trim()
      .escape(),

    body('fname')
      .notEmpty()
      .trim()
      .escape(),

    body('lname')
      .notEmpty()
      .trim()
      .escape(),

    body('password')
      .custom(isValidPassword)
      .withMessage('Password does not meet minimum requirements')
      .trim()
      .escape(),

    body('gender')
      .notEmpty()
      .trim()
      .escape(),

    // Example optional field
    body('role')
      .notEmpty()
      .isNumeric()
      .trim()
      .escape(),

    body('province_id')
      .notEmpty()
      .isNumeric()
      .trim()
      .escape(),

    body('district_id')
      .optional() // ✅ also optional
      .isNumeric()
      .trim()
      .escape(),

    body('zone_id')
      .optional() // ✅ also optional
      .isNumeric()
      .trim()
      .escape(),

    body('school_id')
      .optional() // ✅ also optional
      .isNumeric()
      .trim()
      .escape()
  ];
};

 
exports.updateUser = () => {
  return [
    body('email')
      .notEmpty()
      .normalizeEmail()
      .isEmail()
      .trim()
      .escape(),

    body('fname')
      .notEmpty()
      .trim()
      .escape(),

    body('lname')
      .notEmpty()
      .trim()
      .escape(),

    body('password')
      .custom(isValidPassword)
      .withMessage('Password does not meet minimum requirements')
      .trim()
      .escape(),

    // Example optional field
    body('role')
      .notEmpty()
      .isNumeric()
      .trim()
      .escape(),

    body('school_id')
      .optional() // ✅ also optional
      .isNumeric()
      .trim()
      .escape()
  ];
};

exports.idValidator = () => {
  return [
    param('id')
      .notEmpty().withMessage('ID is required')
      .trim()
      .escape()
  ]
}


exports.schoolIdValidator = () => {
  return [
    param('school_id')
      .notEmpty().withMessage('ID is required')
      .trim()
      .escape()
  ]
}


exports.emailValidator = () => {
  return [
    param('email')
      .notEmpty()
      .normalizeEmail()
      .isEmail()
      .trim()
      .escape()
  ];
};