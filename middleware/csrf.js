const crypto = require("crypto");

module.exports = (req, res, next) => {
  if (!req.session.csrf)
    req.session.csrf = crypto.randomBytes(24).toString("hex");
    res.locals.csrf = req.session.csrf;

  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const t = String(req.body._csrf || req.headers['x-csrf-token'] || "")
    const s = req.session.csrf;
    if (
      t.length !== s.length ||
      !crypto.timingSafeEqual(Buffer.from(t), Buffer.from(s))
    ) {
      return res.status(403).render("error", {
        title: "Invalid request",
        message:
          "Invalid or expired form token. Reload the page and try again.",
      });
    }
  }
  next();
};
