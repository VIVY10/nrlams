const express = require('express');
const { saveSchool,
  updateSchool,
  idValidator,
  schoolIdValidator,
  zoneIdValidator } = require('../validators/schools.js');
const { districtIdValidator } = require('../validators/districts.js');
const { validate } = require('../validators/validate.js');
const { matchedData } = require('express-validator');
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const schoolController = require('../controllers/schoolController');
// const assignmentController = require('../controllers/assignmentController');
// const userController = require('../controllers/userController');
const logger = require('../utils/logger');

const router = express.Router();

// // CRUD Routes
// router.get('/allschools', authenticateUser('/api/auth/login'), schoolController.getAllSchools);
// router.get('/school-details/:id', authenticateUser('/api/auth/login'),
//   idValidator(), validate, schoolController.getSchoolById);
// router.get('/districtSchools/:district_id', authenticateUser('/api/auth/login'),
//   districtIdValidator(), validate, schoolController.GetSchoolsByDistrictId);

router.get('/create-school', authenticateUser('/login'), authorize('Super Admin'),
  async (req, res) => {
    res.render('./schools/create-school')
  })


router.post('/create-school', authenticateUser('/login'), authorize('Super Admin'),
  saveSchool(), validate,
  async (req, res) => {

    const data = matchedData(req)

    const { school_name, school_code, district_id, zone_id } = data
    const schoolCode = await schoolController.generateSchoolCode()

    const results = await schoolController.getSchoolByCode(school_code)
    if (results && results.length > 0) {
      return res.status(400).json({ message: 'School already registered' })
    } 
    const resp = await schoolController.createSchool(school_name, schoolCode, district_id, zone_id)
    res.status(201).json({ message: `school created successfully ID: ${resp}` })
  })

router.get('/view-zone-schools', async (req, res) => {
  res.render('./schools/view-schools')
})

// router.put('/update', authenticateUser('/api/auth/login'), authorize('Supper Admin'),
//   updateSchool(), validate,
//   async (req, res) => {
//     try {
//       const data = matchedData(req)
//       const { school_id, school_code, school_name } = data
//       await schoolController.updateSchool(school_id, school_code, school_name)
//       res.json({ message: 'School updated successfully' });
//     } catch (err) {
//       res.status(500).json({ message: 'Failed to update school', error: err });
//     }
//   });

// router.delete('/delete/:id', authenticateUser('/api/auth/login'), authorize('Supper Admin'),
//   idValidator(), validate, schoolController.deleteSchool);

router.get('/zoneSchools/:zone_id', authenticateUser('/login'),
  zoneIdValidator(), validate, async (req, res) => {
    const sanitizedData = matchedData(req)
    const { zone_id } = sanitizedData;
    let data = ''
    try {
      if (req.user.role_name == 'Super Admin') {
        data = await schoolController.getSchoolsByZoneId(zone_id)
      }
      else if (req.user.role_name == 'DESO') {
        data = await schoolController.getSchoolsByZoneId(zone_id)
      }
      else if (req.user.role_name == 'School Admin') {
        const results = await schoolController.getSchoolUserById(req.user.user_id)
        data = [results]
      }
    } catch (err) {
      res.status(500).json({ success: false, message: 'Error fetching schools', error: err.message });
    }
    res.json(data)
  });

// // Performance
// router.get('school-performance/:id', authenticateUser('/api/auth/login'),
//   idValidator(), validate, schoolController.getSchoolPerformance);

// //low perfoming schools
// router.get('/lowPerformingSchools', authenticateUser('/api/auth/login'), async (req, res) => {
//   const districtUser = await userController.getDistrictUserById(user_id)
//   const lowPerformingSchools = await schoolController.lowPerformingSchools(districtUser.district_id)
// })

// //data issues
// router.get('/dataIssues', authenticateUser('/api/auth/login'), async (req, res) => {
//   const districtUser = await userController.getDistrictUsersById(req.user.user_id)
//   const dataIssues = await schoolController.dataIssues(districtUser.district_id)
//   res.render('./schools/dataIssues', {
//     userController: districtUser,
//     dataIssues
//   })
// })

// router.get('/dataIssues/:school_id', authenticateUser('/api/auth/login'),
//   schoolIdValidator(), validate,
//   async (req, res) => {
//     const data = matchedData(req)
//     const { school_id } = data;
//     const districtUser = await userController.getDistrictUsersById(req.user.user_id)
//     const dataIssues = await schoolController.dataIssuesBySchoolId(districtUser.district_id, school_id)
//     res.status(200).json(dataIssues)
//   });

// router.post('/monitoring', authenticateUser('/api/auth/login'),
//   handleMonitoringUploads,
//   async (req, res) => {
//     try {
//       const result = await monitoringService.createMonitoring(req.body, req.files, req.user.user_id);
//       res.status(200).json({ success: true, data: result });
//     } catch (err) {
//       res.status(500).json({ success: false, message: 'Error saving monitoring data', error: err.message });
//     }
//   });

// router.post('/delete/monitoring', authenticateUser('/api/auth/login'),
//   idValidator(), validate,
//   async (req, res) => {
//     try {
//       const data = matchedData(req)
//       const { id } = data

//       // Remove any leading/trailing spaces and convert to integer
//       monitoringId = parseInt(String(id).trim(), 10);

//       // Validate
//       if (isNaN(monitoringId) || monitoringId <= 0) {
//         return res.status(400).json({ success: false, message: 'Invalid ID' });
//       }
//       const result = await monitoringService.deleteMonitoringReport(monitoringId);
//       res.status(200).json({ success: true, data: result });
//     } catch (err) {
//       res.status(500).json({ success: false, message: 'Error deleting monitoring data', error: err.message });
//     }
//   });

// router.get('/getAllMonitoring', async (req, res) => {
//   try {
//     const result = await monitoringService.getMonitorings();
//     res.json(result);
//   } catch (error) {
//     logger.log('error', 'Error fetching monitorings');
//     res.status(500).send({ message: 'Error fetching monitoring reports' });
//   }
// });

// // Bulk 
// router.post('/import', authenticateUser('/api/auth/login'), authorize('admin'), schoolController.importSchools);

module.exports = router;
