const express = require('express');
const { matchedData } = require('express-validator');
const { saveZone, editZone, idValidator, districtIdValidator } = require('../validators/zones.js');
const { validate } = require('../validators/validate.js');
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const zoneController = require('../controllers/zoneController');
const schoolController = require('../controllers/schoolController');
const userController = require('../controllers/userController');
const logger = require('../utils/logger');
const router = express.Router();
  
router.get('/create-zone',
    authenticateUser(), authorize('super_admin'),
    (req, res) => {
        res.render('./zones/create-zone')
    })


router.post('/create-zone',
    authenticateUser(), authorize('super_admin'),
    saveZone(), validate,
    async (req, res) => {

        const data = matchedData(req)
        const { zone_name, district_id } = data

        const results = await zoneController.getZoneByName(zone_name)
        if (results && results.length > 0) {
            return res.status(400).json({ message: 'Zone already registered' })
        }

        await zoneController.createZone(zone_name, district_id)
        res.status(201).json({ message: 'Zone created successfully' })
    })

router.get('/view-zones',authenticateUser(), async (req, res) => {
    const {role_name, user_id} = req.user
    res.render('./zones/view-zones', {
        user_role_name: role_name,
        user_id: user_id
    })
})


router.get('/getZonesByDistrictId/:district_id',
    authenticateUser(), 
    districtIdValidator(), validate,
    async (req, res) => {
        try {
            const data = matchedData(req)
            const { district_id } = data;
            const zones = await zoneController.getZonesByDistrictId(district_id)
            return res.json(zones)
        } catch (error) {
            logger.log('error', 'Error retrieving zones');
            return res.status(500).json({ error: 'Failed to fetch zones' });
        }
    })

//get zone by ID
router.get('/zone/:id',
    authenticateUser(), 
    idValidator(), validate,
    async (req, res) => {
        try {
            const data = matchedData(req)
            const { id } = data;
            const zone = await zoneController.getZoneById(id)
            return res.json(zone)
        } catch (error) {
            logger.log('error', `${error}`);
            return res.status(500).json({ error: 'Failed to fetch zone' });
        }
    })

module.exports = router;