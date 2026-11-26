const { validationResult } = require("express-validator");
const fs = require("fs");
const path = require("path");
const { dirname } = require("path");
const { fileURLToPath } = require("url");

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};


exports.validatePupilRegistration = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  // Check if the profile picture was uploaded and delete it if there are validation errors
  const profilePicture = req.file?.filename;
  const imagePath = profilePicture ? path.join(__dirname, '../public/images/profile', profilePicture) : null;

  if (imagePath) {
    fs.unlink(imagePath, (err) => {
      if (err) {
        console.error("Error deleting profile picture:", err);
      }
      // console.info("profile pic deleted");
    });
  }

  // Return validation errors as JSON
  return res.status(422).json({
    errors: errors.array(),
  });

  // Error handling middleware
  // const validate = (req, res, next) => {
  //   const errors = validationResult(req);
  //   if (!errors.isEmpty()) {
  //     return res.status(400).json({ errors: errors.array() });
  //   }
  //   next();
  // };
};
