const district = require('../models/districtModel');
const { matchedData } = require('express-validator');

// Create a new district
exports.create = async (connection, province_id, district_name, district_code, education_office_address, contact_number) => {

  try {
    const results = await district.createDistrict(connection, province_id, district_name, district_code, education_office_address, contact_number);
    return results;
  } catch (error) {
    // console.error('Error creating district:', error);
    throw error;
  }
};

// Get all districts
exports.getAll = async (req, res) => {
  try {
    const districts = await district.getDistricts();
    res.json(districts);
  } catch (error) {
    // console.error('Error retrieving districts:', error);
    res.status(500).json({ error: 'Failed to fetch districts' });
  }
};

exports.districtUsers = async (id) => {
  try {
    const results = await district.districtUsers(id);
    return results;
  } catch (error) {
    // console.error('Error retrieving district users:', error);
    throw error;
  }
};

// Get district by ID
exports.getById = async (req, res) => {
  const data = matchedData(req)
  const { id } = data;
  try {
    const results = await district.getDistrictById(id);
    if (results.length === 0) {
      return res.status(404).json({ message: 'District not found' });
    }
    res.json(results);
  } catch (error) {
    // console.error('Error retrieving district:', error);
    res.status(500).json({ error: 'Failed to fetch district' });
  }
};

// Get district by Name
exports.getDistrictByNameAndCode = async (connection, district_name, district_code) => {
  try {
    const results = await district.getDistrictByNameAndCode(connection, district_name, district_code);
    return results;
  } catch (error) {
    // console.error('Error retrieving district:', error);
    throw error;
  }
};

// Get districts by province ID
exports.GetDistrictsByProvinceId = async (provinceId) => {
  try {
    const results = await district.getDistrictByProvinceId(provinceId);
    return results;
  } catch (error) {
    // console.error('Error retrieving districts by province:', error);
    throw error;
  }
};

// Get district admin info
exports.getAdmins = async (req, res) => {
  const data = matchedData(req)
  const { id } = data;
  try {
    const admin = await district.getDistrictAdmins(id);
    if (!admin) {
      return res.status(404).json({ message: 'District admin not found' });
    }
    res.json(admin);
  } catch (error) {
    // console.error('Error retrieving district admin:', error);
    res.status(500).json({ error: 'Failed to fetch district admin' });
  }
};

// Edit a district
exports.updateDistrict = async (district_name, district_code, district_id, education_office_address, contact_number) => {
  try {
    return await district.updateDistrict(district_name, district_code, district_id, education_office_address, contact_number);
  } catch (error) {
    // console.error('Error updating district:', error);
    throw error;
  }
};

// Delete a district
exports.delete = async (req, res) => {
  const data = matchedData(req)
  const { id } = data;
  try {
    await district.deleteDistrict(id);
    res.json({ message: 'District deleted successfully' });
  } catch (error) {
    // console.error('Error deleting district:', error);
    res.status(500).json({ error: 'Failed to delete district' });
  }
};
