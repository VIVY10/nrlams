const router = require("express").Router();
const { authenticateUser, authorize } = require('../middleware/authMiddleware');

const nrcc = require("../controllers/nrccController");

router.get("/national", authenticateUser, authorize("nrcc", "super_admin"), nrcc.dashboard);
router.get("/national/province/:id", authenticateUser, authorize("nrcc", "super_admin"), nrcc.province);

module.exports = router;