const express = require('express');
const router = express.Router();
const RoleController = require('../controllers/roleController');
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../validators/validate.js');
const { idValidator, saveRole, roleCategoryNameValidator } = require('../validators/roles');

// Role endpoints
router.post('/create', authenticateUser('/login'),
    authorize(['Super Admin']), saveRole(), validate, RoleController.createRole);

router.get('/getRoles', RoleController.getRoles);

router.get('/roleById', RoleController.getRoleById);

router.delete('/delete', authenticateUser('/login'), authorize(['Super Admin']),
    idValidator(), validate, RoleController.deleteRole);

// Role category endpoints
router.post('/createRoleCategories', authenticateUser('/login'), authorize(['Super Admin']),
    roleCategoryNameValidator(), validate, RoleController.createRoleCategory);
router.get('/getRoleCategories', RoleController.getRoleCategories);
router.get('/getRoleCategoriesById', RoleController.getRoleCategoryById);
router.delete('/deleteRoleCategories', authenticateUser('/login'), idValidator(), validate,
    authorize(['Super Admin']), RoleController.deleteRoleCategory);

module.exports = router;
