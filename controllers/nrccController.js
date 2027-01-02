const Report = require("../models/Report");
const filters = require("../utils/filters");
const prcc = require("./prccController");

exports.dashboard = async (req, res) => {
  const f = filters(req);
  res.render("national/dashboard", {
    pageStylesheet: '/styles/national-dashboard.css',
    title: "National dashboard",
    f,
    ...(await Report.nationalView(f)),
  });
};

exports.province = (req, res) => {
  prcc.renderProvince(
    req,
    res,
    +req.query.id,
    "/national/province/" + req.query.id,
  );
}

