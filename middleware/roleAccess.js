function allowRoles(...roles) {
  return (req, res, next) => {
    const user = req.session.user;
    if (!user) return res.redirect("/auth/login");

    if (!roles.includes(user.role)) {
      return res.status(403).render("errors/403", { title: "Access denied" });
    }
    next();
  };
}

module.exports = { allowRoles };
