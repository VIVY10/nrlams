const { body, param } = require('express-validator');

// exports.monitoringReportValidator = () => {
//   return [

//   /* ======================
//      GENERAL INFORMATION
//   ======================= */

//     body("schedule_id")
//       .isInt({ min: 1 })
//       .withMessage("Invalid schedule ID")
//       .toInt(),

//     body("province").trim().notEmpty().escape(),
//     body("district").trim().notEmpty().escape(),
//     body("schoolName").trim().isLength({ min: 3 }).escape(),
//     body("zone").trim().escape(),

//     body("teacherName").trim().isLength({ min: 3 }).escape(),

//     body("gender")
//       .isIn(["Male", "Female"])
//       .withMessage("Invalid gender"),

//     body("tsNumber")
//       .trim()
//       .matches(/^[A-Za-z0-9\-]+$/)
//       .withMessage("Invalid TS number"),

//     body("dob").isISO8601().toDate(),

//     body("maritalStatus")
//       .isIn(["Single", "Married", "Divorced", "Widowed"]),

//     body("dofa").isISO8601().toDate(),

//     body("highestQualification").trim().escape(),
//     body("currentAppointment").trim().escape(),
//     body("additionalResponsibility").trim().escape(),

//     body("lastVisitDate").isISO8601().toDate(),
//     body("visitDate").isISO8601().toDate(),

//     /* ======================
//        LESSON PARTICULARS
//     ======================= */

//     body("classTaught").trim().escape(),
//     body("grade").trim().escape(),

//     body("enrollmentGirls").isInt({ min: 0 }).toInt(),
//     body("enrollmentBoys").isInt({ min: 0 }).toInt(),
//     body("totalEnrollment")
//       .isInt({ min: 0 })
//       .toInt()
//       .custom((total, { req }) => {
//         const girls = req.body.enrollmentGirls ?? 0;
//         const boys = req.body.enrollmentBoys ?? 0;
//         if (total !== girls + boys) {
//           throw new Error("Total enrollment must equal boys + girls");
//         }
//         return true;
//       }),

//     body("subject").trim().escape(),
//     body("topic").trim().escape(),
//     body("lessonObjectives").trim().escape(),

//     /* ======================
//        RATINGS (1–5)
//     ======================= */

//     body([
//       "personalAppearance",
//       "punctuality",
//       "teacherPreparedness",
//       "lessonIntroduction",
//       "voiceProjection",
//       "wholeClassActivities",
//       "groupActivities",
//       "pupilsWrittenWork",
//       "knowledgeSubjectMatter",
//       "availabilityResources",
//       "appropriatenessMaterials",
//       "knowledgeSEN",
//       "classManagement",
//       "teacherPupilRelationship",
//       "schemesOfWork",
//       "recordsOfWork",
//       "individualWorkPlan",
//       "lessonPlan",
//       "timeTable",
//       "pupilsAssessmentRecords",
//       "classRegister",
//       "individualSetGoals"
//     ])
//       .isInt({ min: 1, max: 5 })
//       .toInt()
//       .trim()
//       .escape(),

//     /* ======================
//        OBSERVATIONS
//     ======================= */

//     body("strengths").trim().escape(),
//     body("weaknesses").trim().escape(),
//     body("recommendations").trim().escape(),

//     /* ======================
//        SIGNATURES
//     ======================= */

//     body("officerSignature")
//       .optional()
//       .isDataURI()
//       .withMessage("Invalid officer signature"),

//     body("schoolSignature")
//       .optional()
//       .isDataURI()
//       .withMessage("Invalid school signature")
//   ];
// }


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