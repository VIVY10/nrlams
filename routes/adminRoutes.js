const router = require("express").Router();
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const admin = require("../controllers/adminController");


const adminOnly = [authenticateUser(), authorize("super_admin")];

router.get("/admin/dashboard", ...adminOnly, admin.dashboard);
router.get("/nrlams/reports", ...adminOnly, admin.index);

router.get("/admin/users", ...adminOnly, admin.users);

router.get("/admin/users/new", ...adminOnly, admin.newUser);
router.post("/admin/users", ...adminOnly, admin.createUser);
router.post("/admin/users/:id/toggle", ...adminOnly, admin.toggle);
router.post("/admin/users/:id/password", ...adminOnly, admin.resetPassword);
router.get("/admin/geo", ...adminOnly, admin.geo);
router.post("/admin/geo", ...adminOnly, admin.addGeo);

module.exports = router;