const Report = require("../models/Report");
const Geo = require("../models/Geo");
const User = require("../models/User");
const filters = require("../utils/filters");

const STATUSES = ["recommended", "in_progress", "completed"];

exports.dashboard = async (req, res) => {
  const f = filters(req),
    did = req.user.district_id;
  const [district, schools, dist, submitted, interventions] = await Promise.all(
    [
      Geo.district(did),
      Report.schoolPerformance(did, f),
      Report.distribution({ districtId: did }, f),
      Report.aggregate(did, f),
      Report.interventions({ districtId: did }),
    ],
  );
  res.render("district/dashboard", {
    pageStylesheet: '/styles/drcc-dashboard.css',
    title: "District dashboard",
    f,
    district,
    schools,
    dist,
    submitted,
    interventions,
    STATUSES,
  });
};

exports.generate = async (req, res) => {
  const f = filters({ query: req.body }),
    r = await Report.generateAggregate(req.user.district_id, f, req.user.id);
  req.session.flash = r
    ? `Aggregate submitted to the province.${r.worst ? " Intervention recorded for " + r.worst.name + "." : ""}`
    : "No assessments recorded yet for this period.";
  if (r)
  res.redirect(`/district?year=${f.year}&term=${f.term}&period=${f.period}`);
};

exports.school = async (req, res) => {
  const f = filters(req),
    s = await Geo.school(+req.params.id);
  if (!s || s.district_id !== req.user.district_id)
    return res
      .status(404)
      .render("error", {
        title: "Not found",
        message: "School not found in your district.",
      });
  res.render("district/school", {
    title: s.name,
    f,
    school: s,
    dist: await Report.distribution({ schoolId: s.id }, f),
  });
};

exports.schools = async (req, res) => {
  const did = req.user.district_id;  
  res.render("district/schools", {
    title: "Schools & users",
    schools: await Geo.schoolsOfDistrict(did),
    users: await User.schoolUsersInDistrict(did),
    unassigned: await Geo.unassignedSchools(did),
  });
};

// exports.registerUser = async (req, res) => {
//   const b = req.body;
//   let msg = "School user registered.";
//   try {
//     if (
//       !String(b.name || "").trim() ||
//       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || "") ||
//       String(b.password || "").length < 10
//     )
//       throw new Error(
//         "Provide name, valid email and a 10+ character password.",
//       );
//     await User.registerSchoolUser(req.user.district_id, b);

//   } catch (e) {
//     msg = /Duplicate|ER_DUP_ENTRY/.test(e.message)
//       ? "Email already used, or the school already has a user."
//       : e.message;
//   }
//   req.session.flash = msg;
//   res.redirect("/district/schools");
// };

exports.updateIntervention = async (req, res) => {
  const st = STATUSES.includes(req.body.status)
    ? req.body.status
    : "recommended";
  await Report.updateIntervention(
    +req.params.id,
    req.user.district_id,
    String(req.body.action || "").slice(0, 500),
    st,
  );
  res.redirect("/district");
};
