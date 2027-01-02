const Report = require("../models/Report");
const Geo = require("../models/Geo");
const filters = require("../utils/filters");

exports.renderProvince = async (req, res, pid, base) => {
  const f = filters(req)
  const p = await Geo.province(pid);
  const data = await Report.provinceView(pid, f);
  if (!p)
    return res
      .status(404)
      .render("error", { title: "Not found", message: "Province not found." });

  res.render("province/dashboard", {
    pageStylesheet: '/styles/prcc-dashboard.css',
    title: p.province_name + " province",
    f,
    province: p,
    base,
    ...(await Report.provinceView(pid, f)),
  });
};

exports.dashboard = (req, res) =>
exports.renderProvince(req, res, req.user.province_id, "/province");
