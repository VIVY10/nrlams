const router = require("express").Router();
const { authenticateUser } = require('../middleware/authMiddleware');
const {HOME} = require("../config/constants")


router.get("/dashboard", authenticateUser(), (req, res) => res.redirect(HOME[req.user.role_name]));
 
module.exports = router;
