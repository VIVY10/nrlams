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
    authenticateUser('/login'), authorize('Super Admin'),
    (req, res) => {
        res.render('./zones/create-zone')
    })


router.post('/create-zone',
    authenticateUser('/login'), authorize('Super Admin'),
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

router.get('/view-zones',authenticateUser('/login'), async (req, res) => {
    const {role_name, user_id} = req.user
    res.render('./zones/view-zones', {
        user_role_name: role_name,
        user_id: user_id
    })
})


router.get('/getZonesByDistrictId/:district_id',
    authenticateUser('/login'), 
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
    authenticateUser('/api/auth/login'), 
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


// //get zones for schedule monitoring
// router.get('/getZonesByDistrictId', authenticateUser('/api/auth/login'), async (req, res) => {
//     let zones = ''
//     try {

//         if (req.user.role_name == 'DESO') {
//             const user = await userController.getDistrictUsersById(req.user.user_id);
//             zones = await zoneController.getZonesByDistrictId(user.district_id)
//         } else if (req.user.role_name == 'School Admin') {
//             const school_admin = await schoolController.getSchoolUserById(req.user.user_id)
//             zones = await zoneController.getZoneById(school_admin.zone_id)
//         }
//         res.json(zones)

//     } catch (error) {
//         logger.log('error', `Error retrieving zones ${error}`);
//         return res.status(500).json({ error: 'Failed to fetch zones' });
//     }
// })


// //update zone 
// router.put('/edit', authenticateUser('/api/auth/login'), editZone(), validate, zoneController.updateZone)

// //delete zone
// router.delete('/delete/:id', authenticateUser('/api/auth/login'), idValidator(), validate, zoneController.deleteZone)

module.exports = router;