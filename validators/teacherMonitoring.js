const  {body}  = require('express-validator');

exports.checkexamnoValidationRules = () =>{
  return[
    body ('examno').notEmpty().isLength({ min: 12, max: 20 }).withMessage('Must be between 12 and 20 characters long').trim().escape()
  ]
}

exports.pupilValidationRules = () => {
    return [
      body('examno').notEmpty().isNumeric().isLength({ min: 12, max: 20 }).withMessage('Must be between 12 and 20 characters long').trim().escape(),
      body('fname')
      .notEmpty()
      .trim()
      .matches(/^[a-zA-Z\s\']+$/)
      .withMessage('First name can only contain letters, spaces, and apostrophes.')
      .escape(),
      
      body('lname')
      .notEmpty()
      .trim()
      .matches(/^[a-zA-Z\s\']+$/)
      .withMessage('Last name can only contain letters, spaces, and apostrophes.')
      .escape(),

      body('password').custom(isValidPassword).withMessage('Password does not meet minimum requirements')
      .trim().escape(),
      body('dob').notEmpty().isDate().trim().escape(),
      body('gender').notEmpty().trim().escape(),
      body('guardianFname').notEmpty().trim().escape(),
      body('guardianLname').notEmpty().trim().escape(),
      body('phoneNumber').notEmpty().isNumeric().isLength({min: 10}).withMessage('Must be at least 10 chars long').trim().escape(),
      body('relationship').notEmpty().trim().escape(),
      body('classid').notEmpty().trim().escape(),
      body('sponsor').notEmpty().trim().escape(),
      body('ovcstatus').notEmpty().trim().escape(),
      body('studentstatus').notEmpty().trim().escape(),
      body('schoolyear').notEmpty().trim().escape(),
      body('yearlevel').notEmpty().trim().escape()
    ]
  }


  exports.editpupilValidationRules = () => {
    return [
      body('examno').notEmpty().isNumeric().isLength({min: 12, max: 20}).withMessage('Must be at least 12 and 20 chars long').trim().escape(),
      body('fname')
      .notEmpty()
      .trim()
      .matches(/^[a-zA-Z\s\']+$/)
      .withMessage('First name can only contain letters, spaces, and apostrophes.')
      .escape(),
      
      body('lname')
      .notEmpty()
      .trim()
      .matches(/^[a-zA-Z\s\']+$/)
      .withMessage('Last name can only contain letters, spaces, and apostrophes.')
      .escape(),
      body('gender').notEmpty().trim().escape(),
      body('nrcno').notEmpty().isLength({min: 12, max: 20}).withMessage('Must be at least 12 chars long').trim().escape(),
      body('guardianFname').notEmpty().trim().escape(),
      body('guardianLname').notEmpty().trim().escape(),
      body('phoneNumber').notEmpty().isNumeric().isLength({min: 10}).withMessage('Must be at least 10 chars long').trim().escape(),
      body('relationship').notEmpty().trim().escape(),
      body('classid').notEmpty().trim().escape(),
      body('sponsor').notEmpty().trim().escape(),
      body('ovcstatus').notEmpty().trim().escape(),
      body('studentstatus').notEmpty().trim().escape(),
      body('yearlevel').notEmpty().trim().escape()
    ]
  }


  exports.studentSubjectValidationRules = () => {
    return [
      body('classid').notEmpty().isNumeric().trim().escape(),
      body('subjectcode').notEmpty().isNumeric().trim().escape()
    ]
  }

  exports.allocateSubjectValidationRules = () =>{
    return [
      body('teacher').notEmpty().trim().escape(),
      body('subjectid').notEmpty().trim().escape()
    ]
  }

exports.searchPupilValidationRules = () =>{
  return[
    body('examNumber').notEmpty().isNumeric().trim().escape()
  ]
}

exports.schoolyearValidationRules = () =>{
  return[
    body('yearname').notEmpty().trim().escape(),
    body('startdate').notEmpty().trim().isDate().escape(),
    body('enddate').notEmpty().trim().isDate().escape()
  ]
}


exports.addTermValiadtionRules = () =>{
  return[
    body('yearname').notEmpty().trim().escape(),
    body('termnumber').notEmpty().isNumeric().trim().escape(),
    body('startdate').notEmpty().trim().isDate().escape(),
    body('enddate').notEmpty().trim().isDate().escape()
  ]
}

exports.addClassValidationRules = () =>{
  return[
    body('grade').notEmpty().isNumeric().trim().escape(),
    body('class').notEmpty().trim().escape(),
    body('termid').notEmpty().isNumeric().trim().escape()
  ]
}


exports.createSubjectValidationRules = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape(),
    body('department').notEmpty().isNumeric().trim().escape(),
    body('subjectname').notEmpty().trim().escape()
  ]
}


exports.createDepartmentValidationRules = () =>{
  return[
    body('departmentname').notEmpty().trim().escape()
  ]
}


exports.createHodValidationRules = () =>{
  return[
    body('hod').notEmpty().isNumeric().trim().escape(),
    body('department').notEmpty().isNumeric().trim().escape(),
  ]
}

exports.allocateDepartmentValidationRules = () =>{
  return[
    body('teacher').notEmpty().isNumeric().trim().escape(),
    body('department').notEmpty().isNumeric().trim().escape(),
  ]
}

exports.addGuardianTypeValidationRules = () =>{
  return[
    body('guardianType').notEmpty().trim().escape(),
  ]
}

exports.addClassSubjectsValidationrules = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape(),
    body('classid').notEmpty().isNumeric().trim().escape()
  ]
}


exports.getSubjectValidationRules = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape()
  ]
}

exports.getDetailsValidationRules = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape(),
    body('classid').notEmpty().isNumeric().trim().escape(),
    body('examtype').notEmpty().isNumeric().trim().escape(),
    body('term').notEmpty().isNumeric().trim().escape(),
    body('year').notEmpty().isNumeric().trim().escape(),
    body('grade').notEmpty().isNumeric().trim().escape()  
  ]
}

exports.studentResultsValidationRules = () =>{
  return[
    body('year').notEmpty().isNumeric().trim().escape(),
    body('exam').notEmpty().isNumeric().trim().escape(),
    body('term').notEmpty().isNumeric().trim().escape() 
  ]
}

exports.getDetailsValidationRules2 = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape(),
    body('classid').notEmpty().isNumeric().trim().escape(),
    body('examtype').notEmpty().isNumeric().trim().escape(),
    body('schoolyearid').notEmpty().isNumeric().trim().escape(),
    body('termid').notEmpty().isNumeric().trim().escape()
  ]
}

exports.createExamValidationRules = () =>{
  return[
    body('examTitle').notEmpty().trim().escape() 
  ]
}


exports.classInfoValidationrules = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape(),
    body('examtype').notEmpty().isNumeric().trim().escape(),
    body('selectClassid').notEmpty().isNumeric().trim().escape(),
    body('term').notEmpty().isNumeric().trim().escape(),
    body('year').notEmpty().isNumeric().trim().escape() 
  ]
}


exports.marksEntryValidationrules = () =>{
  return[
    body('subjectcode').notEmpty().isNumeric().trim().escape(),
    body('examid').notEmpty().isNumeric().trim().escape(), 
    // Validate that the input is an array
    body('examno').isArray(),,
    // Validate that every element in the array is a number
    body('examno.*').isNumeric().trim().escape(),
    // Validate that the input is an array
    body('score').isArray(),
    // Validate that every element in the array is a number
    body('score.*').isNumeric().trim().escape(),
  ]
}

exports.emailValidationRules = () => {
  return [
    body('email').notEmpty().normalizeEmail().isEmail().trim().escape()
  ]
}

exports.resetPasswordValidationRules = () => {
  return [
    body('password1').custom(isValidPassword).withMessage('Password does not meet minimum requirements'),
    body('password2').custom((value, { req }) => value === req.body.password1).withMessage('Passwords do not match'),
    body('email').notEmpty().normalizeEmail().isEmail().trim().escape(),
    body('token').notEmpty()
  ]
}


exports.contactusValidationRules = () =>{
  return [
    // Validate and sanitize fields
    body('senderName').trim().escape().notEmpty().withMessage('Sender name is required.'),
    body('emailAddress').isEmail().withMessage('Invalid email address.').normalizeEmail(),
    body('emailMessage').trim().escape().notEmpty().withMessage('Message is required.'),
    body('jobtitle').trim().escape()
  ]
}