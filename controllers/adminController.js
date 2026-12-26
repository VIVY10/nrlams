const db = require("../config/db");
const User = require("../models/User");
const Geo = require("../models/Geo");
const { ROLES } = require("../config/constants");

const back = (req, res, msg, to) => {
  req.session.flash = msg;
  res.redirect(to);
};

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

exports.dashboard = async (req, res) => {
  const [users, provinces, districts, schools, learners] = await Promise.all([
    db.one("SELECT COUNT(*) c FROM users"),
    Geo.provinces(),
    Geo.districts(),
    Geo.schools(),
    db.one("SELECT COUNT(*) c FROM learners WHERE active=1"),
  ]);

  res.render("admin/dashboard", {
    title: "Super admin",
    stats: { 
      users: users.c,
      provinces: provinces.length,
      districts: districts.length,
      schools: schools.length,
      learners: learners.c,
    },
  });
};

exports.index = async (req, res) => {
  const [users, provinces, districts, schools, learners] = await Promise.all([
    db.one("SELECT COUNT(*) c FROM users"),
    Geo.provinces(),
    Geo.districts(),
    Geo.schools(),
    db.one("SELECT COUNT(*) c FROM learners WHERE active=1"),
  ]);

  res.render("admin/nrlams_dashboard", {
    title: "Super admin",
    stats: { 
      users: users.c,
      provinces: provinces.length,
      districts: districts.length,
      schools: schools.length,
      learners: learners.c,
    },
  });
};

exports.users = async (req, res) =>
  res.render("admin/users", { title: "Users", users: await User.list() });

exports.newUser = async (req, res) =>
  res.render("admin/user_form", {
    title: "New user",
    provinces: await Geo.provinces(),
    districts: await Geo.districts(),
    schools: await Geo.schools(),
  });

exports.createUser = async (req, res) => {
  const b = req.body,
    role = b.role;
  if (
    !ROLES[role] ||
    !String(b.name || "").trim() ||
    !emailOk(b.email || "") ||
    String(b.password || "").length < 10
  )
    return back(
      req,
      res,
      "Name, valid email, role and a password of at least 10 characters are required.",
      "/admin/users/new",
    );
  const scope = {
    province_id: +b.province_id || null,
    district_id: +b.district_id || null,
    school_id: +b.school_id || null,
  };
  if (
    (role === "prcc" && !scope.province_id) ||
    (role === "drcc" && !scope.district_id) ||
    (role === "school" && !scope.school_id)
  )
    return back(
      req,
      res,
      "Select the province / district / school this role belongs to.",
      "/admin/users/new",
    );
  try {
    const id = await User.create({
      name: b.name.trim(),
      email: b.email.trim(),
      password: b.password,
      role,
      province_id: role === "prcc" ? scope.province_id : null,
      district_id: role === "drcc" ? scope.district_id : null,
      school_id: role === "school" ? scope.school_id : null,
    });

    back(req, res, "User created.", "/admin/users");
  } catch (e) {
    back(
      req,
      res,
      "Could not create user (email already used, or that school already has a user).",
      "/admin/users/new",
    );
  }
};

exports.toggle = async (req, res) => {
  const u = await User.byId(+req.params.id);
  if (!u || u.id === req.user.id)
    return back(req, res, "Not allowed.", "/admin/users");
  await User.setActive(u.id, u.active ? 0 : 1);

  back(req, res, "User updated.", "/admin/users");
};

exports.resetPassword = async (req, res) => {
  const pw = String(req.body.password || "");
  if (pw.length < 10)
    return back(
      req,
      res,
      "Password must be at least 10 characters.",
      "/admin/users",
    );
  await User.setPassword(+req.params.id, pw);

  back(req, res, "Password reset.", "/admin/users");
};

exports.geo = async (req, res) =>
  res.render("admin/geo", {
    title: "Geography",
    provinces: await Geo.provinces(),
    districts: await Geo.districts(),
    schools: await Geo.schools(),
  });

exports.addGeo = async (req, res) => {
  const b = req.body,
    name = String(b.name || "").trim();
  if (!name) return back(req, res, "Name required.", "/admin/geo");
  try {
    if (b.type === "province") await Geo.addProvince(name);
    else if (b.type === "district" && (await Geo.province(+b.parent_id)))
      await Geo.addDistrict(+b.parent_id, name);
    else if (b.type === "school" && (await Geo.district(+b.parent_id)))
      await Geo.addSchool(+b.parent_id, name, b.code);
    else return back(req, res, "Invalid request.", "/admin/geo");

    back(req, res, "Saved.", "/admin/geo");
  } catch (e) {
    back(req, res, "Already exists.", "/admin/geo");
  }
};

