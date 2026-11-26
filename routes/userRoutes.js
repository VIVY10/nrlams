const express = require('express');
const router = express.Router();
const { matchedData } = require('express-validator');
const db = require('../config/database');
const { registerUsers, updateUser, idValidator, schoolIdValidator, emailValidator } = require('../validators/registerUsers.js');
const { validate } = require('../validators/validate.js');
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');
const schoolController = require('../controllers/schoolController');
const roleController = require('../controllers/roleController');
const logger = require('../utils/logger');
 
router.get('/register',
  authenticateUser('/login'),
  authorize('Super Admin'), 
  validate,
  userController.showRegistrationForm);

router.post('/register', authenticateUser('/login'), authorize('Super Admin'),
  registerUsers(), validate,
  async (req, res) => {
    const connection = await db.getConnection(); // get connection for transaction
    await connection.beginTransaction();

    try {
      const data = matchedData(req);
      const { fname, lname, gender, username, email, password, role, province_id, district_id, zone_id, school_id } = data;

      // Convert empty/undefined to null
      const finalProvinceId = (!province_id || province_id === "") ? null : province_id;
      const finalDistrictId = (!district_id || district_id === "") ? null : district_id;
      const finalZoneId = (!zone_id || zone_id === "") ? null : zone_id;
      const finalSchoolId = (!school_id || school_id === "") ? null : school_id;

      const capitalizeFirst = (str = '') =>
        str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

      const final_fname = capitalizeFirst(fname);
      const final_lname = capitalizeFirst(lname);


      const roleId = parseInt(role, 10);
      if (isNaN(roleId)) {
        await connection.rollback();
        return res.status(400).json({ message: 'Invalid role selected. Please try again.' });
      }

      // 1. Check if user already exists
      const existingUser = await userController.findUserByEmail(email);
      const existUser = await userController.findByUsername(username);

      console.log(existUser)

      if (existingUser.length > 0 || existUser.length > 0) {
        await connection.rollback();
        return res.status(400).json({ message: existingUser.length > 0 ? 'Email already registered' : 'Username already registered' });
      }

      // 2. Get role
      const [userRole] = await roleController.getRoleById(roleId);

      // 3. Role-based field checks
      if (['DEBS', 'ESO GI', 'DESO', 'ESO ODL'].includes(userRole.role_name) && !finalDistrictId) {
        await connection.rollback();
        return res.status(400).json({ message: 'District is required for this role.' });
      }

      if (['Provincial Admin', 'SESO', 'PESO', 'PEO'].includes(userRole.role_name) && !finalProvinceId) {
        await connection.rollback();
        return res.status(400).json({ message: 'Province is required for this role.' });
      }

      if (['Teacher', 'School Admin'].includes(userRole.role_name) && !finalSchoolId) {
        await connection.rollback();
        return res.status(400).json({ message: 'School is required for this role.' });
      }

      // 4. School admin rules
      if (userRole.role_name === 'School Admin') {
        const schoolAdmin = await schoolController.schoolHeadTeacher(finalSchoolId);

        if (schoolAdmin.length > 0) {
          await connection.rollback();
          return res.status(400).json({ message: 'School Admin already exists for this school.' });
        }

        // Register School Admin
        const [results] = await userController.registerUser(
          final_fname, final_lname, gender, username, email, password,
          roleId, finalProvinceId, finalDistrictId, finalZoneId, finalSchoolId,
          connection
        );

        await schoolController.createSchoolAdmin(finalSchoolId, results.insertId, connection);

        await connection.commit();
        return res.status(201).json({ message: 'School Admin registered successfully' });
      }

      // If first user is not admin, block
      const schoolAdmin = await schoolController.schoolHeadTeacher(finalSchoolId);

      if (schoolAdmin.length === 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'The first user for a school must be a School Admin.' });
      }

      // 5. Register non-admin user
      await userController.registerUser(
        final_fname, final_lname, gender, username, email, password,
        roleId, finalProvinceId, finalDistrictId, finalZoneId, finalSchoolId,
        connection
      );

      await connection.commit();
      res.status(201).json({ message: 'User registered successfully' });

    } catch (err) {
      await connection.rollback();
      res.status(500).json({ message: "Failed to register user" });
    } finally {
      connection.release();
    }
  }
);
router.get('/view-users', authenticateUser('/login'),
  authorize('Super Admin', 'DESO', 'School Admin'),
  async (req, res) => {
    res.render('./users/view-users', {
      userRole: req.user.role_name
    })
  })

router.get('/search/:id', authenticateUser('/login'),
  idValidator(), validate, userController.search);

// // Get user by school ID
// router.get('/schoolTeachers/:school_id', authenticateUser('/api/auth/login'),
//   schoolIdValidator(), validate, userController.getUsersBySchoolId);

// // Get user by ID
// router.get('/id/:id', authenticateUser('/api/auth/login'), userController.getUserById);

// // Get user by ID
// router.get('/email/:email', authenticateUser('/api/auth/login'),
//   emailValidator(), validate, userController.getUserByEmail);

// // Update user
// router.put('/update/:id', authenticateUser('/api/auth/login'), authorize('Super Admin'),
//   updateUser(), idValidator(), validate, userController.updateUser);

// // Delete user
// router.delete('/delete/:id', authenticateUser('/api/auth/login'),
//   authorize('Super Admin'), idValidator(), validate, userController.deleteUser
// );

// List all users, optionally filter by district or school 
router.get('/allusers', userController.listUsers);

module.exports = router;

