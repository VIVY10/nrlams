const { query, one } = require("../config/db");
const { BENCHMARK, LEVELS } = require("../config/constants");
const zeros = () => LEVELS.map(() => 0);

const empty = () => ({
  grades: { 1: zeros(), 2: zeros(), 3: zeros() },
  total: 0,
});

const rowPct = (row) => {
  const t = row.reduce((a, b) => a + b, 0);
  return t
    ? Math.round((row.slice(BENCHMARK).reduce((a, b) => a + b, 0) * 100) / t)
    : null;
};

const pct = (d) => {
  const b = [1, 2, 3].reduce(
    (t, g) => t + d.grades[g].slice(BENCHMARK).reduce((x, y) => x + y, 0),
    0,
  );
  return d.total ? Math.round((b * 100) / d.total) : null;
};

async function distribution(scope, f) {
  const w = [],
    p = [f.year, f.term, f.period];
  if (scope.schoolId) {
    w.push("a.school_id=?");
    p.push(scope.schoolId);
  }
  if (scope.districtId) {
    w.push("s.district_id=?");
    p.push(scope.districtId);
  }

  const rows = await query(
    `SELECT l.grade g,a.level lv, COUNT(*) n FROM assessments a JOIN learners l ON l.id=a.learner_id JOIN schools s ON s.school_id=a.school_id
    WHERE a.year=? AND a.term=? AND a.period=? ${w.length ? "AND " + w.join(" AND ") : ""} GROUP BY l.grade,a.level`,
    p,
  );

  const d = empty();
  rows.forEach((r) => {
    d.grades[r.g][r.lv] = Number(r.n);
    d.total += Number(r.n);
  });
  return d;
}

function sum(list) {
  const d = empty();
  list.forEach((x) => {
    [1, 2, 3].forEach((g) =>
      x.grades[g].forEach((n, i) => (d.grades[g][i] += n)),
    );
    d.total += x.total;
  });
  return d;
}

async function schoolPerformance(did, f) {
  const rows = await query(
    `SELECT 
      s.school_id, 
      s.school_name,
      (SELECT COUNT(*) FROM learners WHERE school_id = s.school_id AND active = 1) enrolled, 
      (SELECT COUNT(*) FROM assessments a JOIN learners l ON l.id = a.learner_id WHERE l.active = 1 AND a.year = ? AND a.term = ? AND a.period = ?) assessed, 
      COALESCE(SUM(a.level>=?),0) bench
    FROM schools s LEFT JOIN assessments a ON a.school_id = s.school_id AND a.year = ? AND a.term = ? AND a.period = ? WHERE s.district_id = ? GROUP BY s.school_id, s.school_name ORDER BY s.school_name`,
    [f.year, f.term, f.period, BENCHMARK, f.year, f.term, f.period, did],
  );
  
  return rows.map((s) => {
    const assessed = Number(s.assessed),
      bench = Number(s.bench);
    return {
      id: s.school_id,
      name: s.school_name,
      enrolled: Number(s.enrolled),
      assessed,
      bench,
      pct: assessed ? Math.round((bench * 100) / assessed) : null,
    };
  });
}

// DRCC action: snapshot district aggregate + system records an intervention for the least-performing school
async function generateAggregate(did, f, userId) {
  const d = await distribution({ districtId: did }, f);
  if (!d.total) return null;
  await query(
    `INSERT INTO district_aggregates(district_id,year,term,period,data,submitted_by) VALUES(?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE data=VALUES(data),submitted_by=VALUES(submitted_by),submitted_at=NOW()`,
    [did, f.year, f.term, f.period, JSON.stringify(d), userId],
  );
  const worst = (await schoolPerformance(did, f))
    .filter((s) => s.assessed > 0)
    .sort((a, b) => a.pct - b.pct)[0];
  if (worst)
    await query(
      `INSERT INTO interventions(district_id,school_id,year,term,period,benchmark_pct,action) VALUES(?,?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE benchmark_pct=VALUES(benchmark_pct),updated_at=NOW()`,
      [
        did,
        worst.id,
        f.year,
        f.term,
        f.period,
        worst.pct,
        "Targeted remedial reading support and a mentoring visit (system recommendation).",
      ],
    );
  return { d, worst };
}
const aggregate = (did, f) =>
  one(
    "SELECT * FROM district_aggregates WHERE district_id=? AND year=? AND term=? AND period=?",
    [did, f.year, f.term, f.period],
  );

const interventions = ({ districtId, provinceId }) =>
  query(
    `SELECT i.*, s.school_name school, d.district_name district FROM interventions i JOIN schools s ON s.school_id=i.school_id JOIN districts d ON d.district_id=i.district_id
  WHERE ${districtId ? "i.district_id=?" : "d.province_id=?"} ORDER BY i.updated_at DESC LIMIT 50`,
    [districtId || provinceId],
  );
const updateIntervention = (id, did, action, status) =>
  query(
    "UPDATE interventions SET action=?,status=? WHERE id=? AND district_id=?",
    [action, status, id, did],
  );

async function aggregates(f, provinceId) {
  const rows = await query(
    `SELECT a.district_id, a.data, a.submitted_at, d.province_id FROM district_aggregates a JOIN districts d ON d.district_id = a.district_id
    WHERE a.year=? AND a.term=? AND a.period=? ${provinceId ? "AND d.province_id=?" : ""}`,
    [f.year, f.term, f.period].concat(provinceId ? [provinceId] : []),
  );
  return rows.map((r) => ({ ...r, dist: JSON.parse(r.data) }));
}

async function provinceView(pid, f) {
  const aggs = await aggregates(f, pid);
  const by = Object.fromEntries(aggs.map((a) => [a.district_id, a]));
  const districts = (
    await query(
      "SELECT district_id, district_name FROM districts WHERE province_id = ? ORDER BY district_name",
      [pid],
    )
  ).map((d) => {
    const a = by[d.district_id];
    return {
      ...d,
      submitted: !! a,
      at: a && a.submitted_at,
      dist: a ? a.dist : null,
      pct: a ? pct(a.dist) : null,
    };
  });
  return {
    districts,
    summary: sum(aggs.map((a) => a.dist)),
    interventions: await interventions({ provinceId: pid }),
  };
}
async function nationalView(f) {
  const aggs = await aggregates(f);
  const counts = Object.fromEntries(
    (
      await query(
        "SELECT province_id, COUNT(*) c FROM districts GROUP BY province_id",
      )
    ).map((r) => [r.province_id, Number(r.c)]),
  );
  const provinces = (
    await query(
      "SELECT province_id, province_name FROM provinces ORDER BY province_name",
    )
  ).map((p) => {
    const list = aggs.filter((a) => a.province_id === p.province_id);
    const dist = sum(list.map((a) => a.dist));
    //console.log(dist)
    return {
      ...p,
      reported: list.length,
      districts: counts[p.province_id] || 0,
      dist,
      pct: pct(dist),
    };
  });
  return { provinces, summary: sum(aggs.map((a) => a.dist)) };
}

module.exports = {
  distribution,
  schoolPerformance,
  generateAggregate,
  aggregate,
  interventions,
  updateIntervention,
  provinceView,
  nationalView,
  pct,
  rowPct,
};
