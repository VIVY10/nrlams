const { body } = require('express-validator');

// Password validation function
function isValidPassword(password) {
  //  password validation logic here
  // Minimum 8 characters, at least one uppercase letter, one lowercase letter, one number and one special character
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  return passwordRegex.test(password);
}

exports.loginValidator = () => {
  return [
    body('email')
      .notEmpty()
      .normalizeEmail()
      .isEmail()
      .trim()
      .escape(),

    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 4 }).withMessage('Password must be at least 4 characters long')
      .trim()
      .escape(), 
  ];
};
