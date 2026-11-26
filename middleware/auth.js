module.exports = requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash("error", "Please sign in to continue.");
    return res.redirect("/auth/login");
  }
  next();
}
