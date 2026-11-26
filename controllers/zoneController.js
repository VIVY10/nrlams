const zoneModel = require('../models/zoneModel');
const province = require('../models/provinceModel');
const district = require('../models/districtModel');
const { matchedData } = require('express-validator');

  // Create a new province
  exports.createZone = async (zone_name, district_id) => {
    try { 
      const results = await zoneModel.createZone(zone_name, district_id);
      return results;
    } catch (error) {      
    //   console.error('Error creating province:', error);
      throw error
    }
  };

  // Get user by Name
exports.getZoneByName = async (zone_name) => {
    try {
        const rows = await zoneModel.getZoneByName(zone_name);
        return rows;
    } catch (err) {
        throw err;
    }
};

// Get user by ID
exports.getZoneById = async (zone_id) => {
    try {
        const rows = await zoneModel.getZoneById(zone_id);
        return rows;
    } catch (err) {
        throw err;
    }
}; 

// Get user by ID
exports.getZonesByDistrictId = async (district_id) => {
    try {
        const zones = await zoneModel.getZonesByDistrictId(district_id);
        return zones;
    } catch (err) {
        throw err;
    }
};


// // Get user by ID
// exports.countZonesByDistrictId = async (district_id) => {
//     try {
//         const [zones] = await zoneModel.countZonesByDistrictId(district_id);
//         return zones;
//     } catch (err) {
//         throw err;
//     }
// };


// exports.updateZone = async (req, res) => {
//     try {
//         const data = matchedData(req);
//         const { zone_id, zone_name } = data;
//         await zoneModel.updateZone(zone_id, zone_name)
//         res.json({ message: 'zone updated successfully' });
//     } catch (err) {
//         res.status(500).json({ message: 'Error updating zone', error: err });
//     }
// };

 
// // Delete user
// exports.deleteZone = async (req, res) => {
//     const data = matchedData(req)
//     const { id } = data;
//     try {
//         await zoneModel.deleteZone(id);
//         res.json({ message: 'Zone deleted successfully' });
//     } catch (err) {
//         res.status(500).json({ message: 'Error deleting Zone', error: err });
//     }
// };
