const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { saveProvince, updateProvince, idValidator } = require('../validators/provinces.js');
const { validate } = require('../validators/validate.js');
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const provinceController = require('../controllers/provinceController');
const prcc = require("../controllers/prccController");
const { matchedData } = require('express-validator');

// Routes 
router.get('/create-province', authenticateUser(), authorize('super_admin'),
    async (req, res) => {
        res.render("./province/create-province")
    });


router.post('/create-province', authenticateUser(),
    authorize('super_admin'), saveProvince(), validate, async (req, res) => {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            const data = matchedData(req);
            const { province_name, province_code } = data;

            // Make sure to await DB calls
            const prov = await provinceController.getProvinceByName(province_name, province_code, connection);

            if (prov.length > 0) {
                await connection.rollback();
                return res.status(400).json({ message: 'Province name or code already registered' });
            }

            // Must await create()
            await provinceController.create(province_name, province_code, connection);

            await connection.commit();
            return res.status(201).json({ message: 'Province created successfully' });

        } catch (err) {
            await connection.rollback();
            return res.status(500).json({ message: 'province creation failed' });

        } finally {
            connection.release();
        }
    });


router.get('/view-provinces', authenticateUser('/login'), async (req, res) => {
    res.render('./province/view-provinces')
})


router.get('/provinces', authenticateUser('/login'), async (req, res) => {
    let provinces = '';
    provinces = await provinceController.getAllProvinces()
    res.json(provinces)
});

router.get('/provinces/:id', authenticateUser('/login'),
    idValidator(), validate, provinceController.getProvinceById);

router.get('/search-admin', authenticateUser('/login'),
    idValidator(), validate, provinceController.getAdmins);

router.put('/provinces', authenticateUser('/login'), authorize('Super Admin'),
    updateProvince(), validate,
    async (req, res) => {
        const data = matchedData(req)
        const { province_id, province_name, province_code } = data
        const result = await provinceController.update(province_id, province_name, province_code)
        if (result) {
            res.json({ message: 'province updated successfully' });
        } else {
            res.status(500).json({ error: 'Failed to update province' });
        }
    })

router.delete('/provinces/:id',
    authenticateUser('/login'), authorize('Super Admin'),
    idValidator(), validate, provinceController.delete
);

router.get("/province", authenticateUser(), authorize("prcc"), prcc.dashboard);

module.exports = router;
