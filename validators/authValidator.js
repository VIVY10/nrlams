const { body } = require("express-validator");

/*
|--------------------------------------------------------------------------
| Reusable Validators
|--------------------------------------------------------------------------
*/
const optionalText = (field, maxLength, message) =>
  body(field)
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: maxLength })
    .withMessage(message || `${field} must not exceed ${maxLength} characters.`)
    .escape();

const nameValidator = (field, label) =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isLength({ min: 2, max: 100 })
    .withMessage(`${label} must be between 2 and 100 characters.`)
    .matches(/^[A-Za-zÀ-ÿ' -]+$/)
    .withMessage(`${label} contains invalid characters.`)
    .escape();

const optionalNameValidator = (field, label) =>
  body(field)
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage(`${label} must not exceed 100 characters.`)
    .matches(/^[A-Za-zÀ-ÿ' -]+$/)
    .withMessage(`${label} contains invalid characters.`)
    .escape();

/*
|--------------------------------------------------------------------------
| Date Validator
|--------------------------------------------------------------------------
*/

const strictDateValidator = (field, label) =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage(`${label} must be in YYYY-MM-DD format.`)
    .isISO8601({ strict: true })
    .withMessage(`Enter a valid ${label.toLowerCase()}.`);

const requiredText = (field, message = `${field} is required.`) =>
  body(field).trim().notEmpty().withMessage(message);

const requiredInt = (field, message = `${field} must be a valid number.`) =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage(`${field} is required.`)
    .isInt()
    .withMessage(message);

const otherNameValidator = (field, label) =>
  body(field).optional().trim().escape();

const dateValidator = (field = "date") =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage("date is required.")
    .isISO8601({ strict: true })
    .withMessage("date must be a valid date in YYYY-MM-DD format.");

const phoneValidator = (field = "phoneNumber") =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .matches(/^\d{10}$/)
    .withMessage("Phone number must contain exactly 10 digits.");

const isValidPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

const passwordValidator = (field = "password") =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage(`${field} is required.`)
    .isLength({ min: 8, max: 72 })
    .withMessage(`${field} must be between 8 and 72 characters.`)
    .matches(/[A-Z]/)
    .withMessage(`${field} must contain at least one uppercase letter.`)
    .matches(/[a-z]/)
    .withMessage(`${field} must contain at least one lowercase letter.`)
    .matches(/\d/)
    .withMessage(`${field} must contain at least one number.`)
    .matches(/[^A-Za-z0-9]/)
    .withMessage(`${field} must contain at least one special character.`);

const emailValidator = (field = "email") =>
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail();


module.exports = loginvalidator = () => [
  passwordValidator(password),
  emailValidator(email)
];
