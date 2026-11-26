
const express = require("express");
const passport = require("passport");

const controller = require("../controllers/authController");

const router = express.Router();

router.get("/login", (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect("/dashboard");
  }
  return controller.showLogin(req, res);
});
 
router.post(
  "/login",
  passport.authenticate("user", {
    successRedirect: "/dashboard",
    failureRedirect: "/login",
    failureFlash: true,
  }),
);

router.get("/logout", controller.logout);

module.exports = router;

