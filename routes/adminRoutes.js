const router = require("express").Router();
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const admin = require("../controllers/adminController");


const adminOnly = [authenticateUser, authorize("super_admin")];

router.get("/admin/dashboard", authenticateUser(), authorize("super_admin"), admin.dashboard);
router.get("/nrlams/reports", admin.index);

router.get("/admin/users", admin.users);

router.get("/admin/users/new", admin.newUser);
router.post("/admin/users", admin.createUser);
router.post("/admin/users/:id/toggle", admin.toggle);
router.post("/admin/users/:id/password", admin.resetPassword);
router.get("/admin/geo", admin.geo);
router.post("/admin/geo", admin.addGeo);

module.exports = router;