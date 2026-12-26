const Learner = require('../models/Learner'); const Assess = require('../models/Assessment'); const Report = require('../models/Report');
const Geo = require('../models/Geo'); const Log = require('../models/Log'); const filters = require('../utils/filters'); const { PERIODS } = require('../config/constants');
const gradeOf = v => [1, 2, 3].includes(+v) ? +v : null;

exports.dashboard = async (req, res) => {
  const f = filters(req), school = await Geo.school(req.user.school_id);
  const status = await Promise.all(PERIODS.map(async p => ({ ...p, assessed: (await Report.distribution({ schoolId: school.id }, { ...f, period: p.key })).total })));
  res.render('school/dashboard', { title: 'School dashboard', f, school, enrolled: await Learner.count(school.id), status, dist: await Report.distribution({ schoolId: school.id }, f) });
};
exports.learners = async (req, res) => res.render('school/learners', { title: 'Learners', school: await Geo.school(req.user.school_id), learners: await Learner.list(req.user.school_id) });
exports.addLearner = async (req, res) => {
  const b = req.body, fn = String(b.first_name || '').trim().slice(0, 60), ln = String(b.last_name || '').trim().slice(0, 60);
  if (!fn || !ln || !gradeOf(b.grade) || !['F', 'M'].includes(b.gender)) req.session.flash = 'Please complete all learner fields.';
  else { const id = await Learner.create({ school_id: req.user.school_id, first_name: fn, last_name: ln, gender: b.gender, grade: +b.grade }); await Log.write(req, 'audit', 'learner_registered', 'learner ' + id); req.session.flash = 'Learner registered.'; }
  res.redirect('/school/learners');
};
exports.removeLearner = async (req, res) => { await Learner.deactivate(+req.params.id, req.user.school_id); await Log.write(req, 'audit', 'learner_removed', 'learner ' + req.params.id); res.redirect('/school/learners'); };
exports.assessForm = async (req, res) => { const f = filters(req), grade = gradeOf(req.query.grade); res.render('school/assess', { title: 'Reading assessment', f, grade, roster: await Assess.roster(req.user.school_id, grade, f) }); };
exports.assessSave = async (req, res) => {
  const f = filters({ query: req.body }), grade = gradeOf(req.body.grade), roster = await Assess.roster(req.user.school_id, grade, f); let n = 0;
  for (const l of roster) {            // only learners belonging to this school are ever written
    const v = req.body['level_' + l.id]; if (v === undefined || v === '') continue;
    const lv = parseInt(v); if (lv >= 0 && lv <= 2) { await Assess.save(l.id, req.user.school_id, f, lv, req.user.id); n++; }
  }
  await Log.write(req, 'audit', 'assessment_saved', `${f.year} T${f.term} ${f.period}: ${n} learners`); req.session.flash = `${n} reading levels saved.`;
  res.redirect(`/school/assess?year=${f.year}&term=${f.term}&period=${f.period}&grade=${grade || ''}`);
};
