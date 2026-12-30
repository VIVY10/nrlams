const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { saveDistrict, updateDistrict, idValidator, provinceIdValidator } = require('../validators/districts.js');
const { validate } = require('../validators/validate.js');
const { authenticateUser, authorize } = require('../middleware/authMiddleware.js');
const districtController = require('../controllers/districtController');
const drcc = require("../controllers/drccController");
const filters = require("../utils/filters");
const Report = require("../models/Report");
const Geo = require("../models/Geo");
const User = require("../models/User");
const {LEVELS, GRADES} = require("../config/constants.js")
const { sendCsv } = require('../utils/csv');

const provinceController = require('../controllers/provinceController');
const { matchedData } = require('express-validator');

// Routes
router.get('/create-district', authenticateUser(), authorize('super_admin'),
    async (req, res) => {
        let errors = [];

        try {

            const provinces = await provinceController.getAllProvinces();

            if (!provinces || provinces.length === 0) {
                errors.push({ msg: "You cannot register a district without a province." });
            }

            return res.render('./district/create-district', {
                provinces,
                errors
            });

        } catch (err) {
            errors.push({ msg: "An unexpected error occurred while loading provinces." });

            return res.render('./district/create-district', {
                provinces: [],
                errors
            });
        }
    });


router.post('/create-district',
    authenticateUser(), authorize('super_admin'),
    saveDistrict(), validate, async (req, res) => {
        let connection;

        try {
            connection = await db.getConnection();
            await connection.beginTransaction();

            const data = matchedData(req);
            const { province_id, district_name, district_code, education_office_address, contact_number } = data;

            // Check if district already exists
            const dist = await districtController.getDistrictByNameAndCode(connection, district_name, district_code);

            if (dist && dist.length > 0) {
                await connection.rollback();
                return res.status(400).json({ message: 'District already registered' });
            }

            // Create district
            const resp = await districtController.create(
                connection,
                province_id,
                district_name,
                district_code,
                education_office_address,
                contact_number
            );

            await connection.commit();
            return res.status(201).json({ message: 'District created successfully' });

        } catch (err) {

            if (connection) {
                await connection.rollback();
            }

            return res.status(500).json({ error: 'Failed to create district' });

        } finally {
            if (connection) {
                connection.release();
            }
        }
    });

router.get('/view-districts', authenticateUser('/login'), async (req, res) => {
    res.render('./district/view-districts')
})
 


// router.get('/search', districtController.getAll);

router.get('/districts/:id', authenticateUser('/login'),
    idValidator(), validate, districtController.getById);

router.get('/districtsByProvinceId/:provinceId', authenticateUser('/login'),
    provinceIdValidator(), validate,
    async (req, res) => {
        try {
            const data = matchedData(req)
            const { provinceId } = data;
            const districts = await districtController.GetDistrictsByProvinceId(provinceId);
            return res.json(districts);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch districts' });
        }
    });

router.get("/district", authenticateUser(), authorize("drcc"), drcc.dashboard);
router.post("/district/aggregate", drcc.generate);
router.get("/district/schools", drcc.schools);
// router.post("/district/schools", drcc.registerUser);
router.get("/district/school/:id", drcc.school);
router.post("/district/interventions/:id", drcc.updateIntervention);

router.get('/district/export/distribution.csv', authenticateUser(), authorize("drcc"), async (req, res, next) => {
  try {
    const f = filters(req)
    const did = req.user.district_id;
    const [district, schools, dist, submitted, interventions] = await Promise.all(
        [
          Geo.district(did),
          Report.schoolPerformance(did, f),
          Report.distribution({ districtId: did }, f),
          Report.aggregate(did, f),
          Report.interventions({ districtId: did }),
        ],
      );

    const rows = [['Grade', ...LEVELS.map(l => l.label), 'Total', '% at benchmark']];

    GRADES.forEach(g => {
      const row = dist.grades[g];
      const total = row.reduce((a, b) => a + b, 0);
      rows.push([`Grade ${g}`, ...row, total, Report.rowPct(row) ?? 'No data']);
    });

    sendCsv(res, `${district.district_name}-distribution-${f.year}-T${f.term}-${f.period}.csv`, rows);
  } catch (err) { next(err); }
});

router.get('/district/export/schools.csv', authenticateUser(), authorize("drcc"), async (req, res, next) => {
  try {
        const f = filters(req)
    const did = req.user.district_id;
    const [district, schools, dist, submitted, interventions] = await Promise.all(
        [
          Geo.district(did),
          Report.schoolPerformance(did, f),
          Report.distribution({ districtId: did }, f),
          Report.aggregate(did, f),
          Report.interventions({ districtId: did }),
        ],
      );

    // const { district, schools, f } = await loadDistrictData(req);
    const rows = [['School', 'Enrolled', 'Assessed', '% at benchmark']];
    schools.forEach(s => rows.push([s.name, s.enrolled, s.assessed, s.pct ?? 'No data']));

    sendCsv(res, `${district.district_name}-schools-${f.year}-T${f.term}-${f.period}.csv`, rows);
  } catch (err) { next(err); }
});

// router.get('/admins/:id', authenticateUser('/login'),
//     idValidator(), validate, districtController.getAdmins);

// router.put('/districts', authenticateUser('/login'), authorize('Super Admin'),
//     updateDistrict(), validate,
//     async (req, res) => {
//         const data = matchedData(req)
//         const { district_name, district_code, district_id, education_office_address, contact_number } = data
//         const result = await districtController.updateDistrict(district_name, district_code, district_id, education_office_address, contact_number)
//         if (result) {
//             res.json({ message: 'district updated successfully' });
//         } else {
//             res.status(500).json({ error: 'Failed to update district' });
//         }
//     })

// router.delete('/delete/:id', authenticateUser('/login'),
//     idValidator(), validate, districtController.delete);

module.exports = router;
