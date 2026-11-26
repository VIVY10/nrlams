const { body, param } = require('express-validator');

exports.saveDistrict = () => {
  return [
    // Province
    body('province_id')
      .notEmpty().withMessage('Province is required')
      .trim(),

    // District Name
    body('district_name')
      .notEmpty().withMessage('District name is required')
      .isLength({ min: 4, max: 30 })
      .withMessage('District name must be between 4 to 30 characters')
      .trim(),

    // District Code
    body('district_code')
      .notEmpty().withMessage('District code is required')
      .matches(/^[A-Za-z0-9\-]+$/)
      .withMessage('District code can only contain letters, numbers, and dashes')
      .trim(),

    // Education Office Address
    body('education_office_address')
      .notEmpty().withMessage('Education office address is required')
      .trim(),

    // Contact Number
    body('contact_number')
      .notEmpty().withMessage('Contact number is required')
      .matches(/^\+?[0-9]{9,12}$/)
      .withMessage('Contact number must be a valid phone number (9–12 digits)')
      .trim()
  ];
};


exports.updateDistrict = () => {
  return [
    // District Name
    body('district_name')
      .notEmpty().withMessage('District name is required')
      .isLength({ min: 4, max: 30 })
      .withMessage('District name must be between 4 to 30 characters')
      .trim()
      .escape(),

    // District Code
    body('district_code')
      .notEmpty().withMessage('District code is required')
      .matches(/^[A-Za-z0-9\-]+$/)
      .withMessage('District code can only contain letters, numbers, and dashes')
      .trim()
      .escape(),

    // Disctrict
    body('district_id')
      .notEmpty().withMessage('district is required')
      .trim()
      .escape(),

    // Education Office Address
    body('education_office_address')
      .notEmpty().withMessage('Education office address is required')
      .trim()
      .escape(),

    // Contact Number
    body('contact_number')
      .notEmpty().withMessage('Contact number is required')
      .matches(/^\+?[0-9]{9,12}$/)
      .withMessage('Contact number must be a valid phone number (9–12 digits)')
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

exports.provinceIdValidator = () => {
  return [
    // province
    param('provinceId')
      .notEmpty().withMessage('district is required')
      .trim()
      .escape()
  ];
};


exports.districtIdValidator = () => {
  return [
    param('district_id')
      .notEmpty().withMessage('district is required')
      .trim()
      .escape()
  ]
}