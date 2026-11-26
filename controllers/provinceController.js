const province = require('../models/provinceModel');
const { matchedData } = require('express-validator');

const Province = {
  // Create a new province
  create: async (province_name, province_code, connection) => {
    try {
      const results = await province.createProvince(province_name, province_code, connection);
      return results;
    } catch (error) {      
      // console.error('Error creating province:', error);
      throw error
    }
  },

  // Get all provinces
  getAllProvinces: async (req, res) => {
    try {
      const results = await province.getProvinces();
      return results;
    } catch (error) {
      // console.error('Error retrieving provinces:', error);
      res.status(500).json({ error: 'Failed to fetch provinces' });
    }
  },

    // Get province by ID
  getProvinceByName: async (province_name, province_code, connection) => {
    try {
      const results = await province.getProvinceByName(province_name, province_code, connection);
      return results
    } catch (error) {
      // console.error('Error retrieving province:', error);
      throw error;
    } 
  },

  // Get province by ID
  getProvinceById: async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
      const results = await province.getProvinceById(id);
      if (!results) {
        return res.status(404).json({ message: 'Province not found' });
      }
      res.json(results);
    } catch (error) {
      // console.error('Error retrieving province:', error);
      res.status(500).json({ error: 'Failed to fetch province' });
    }
  },


  // Get province admins
  getAdmins: async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
      const admin = await province.getProvinceAdmins(id);
      if (!admin) {
        return res.status(404).json({ message: 'Province admin not found' });
      }
      res.json(admin);
    } catch (error) {
      // console.error('Error retrieving province admin:', error);
      res.status(500).json({ error: 'Failed to fetch province admin' });
    }
  },

    // Delete a province
  update: async (province_id, province_name, province_code) => {
    try {
      return await province.updateProvince(province_id, province_name, province_code);
    } catch (error) {
      // console.error('Error updating province:', error);
      throw error;
    }
  },

  // Delete a province
  delete: async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
      await province.deleteProvince(id);
      res.json({ message: 'Province deleted successfully' });
    } catch (error) {
      // console.error('Error deleting province:', error);
      res.status(500).json({ error: 'Failed to delete province' });
    }
  }
};

module.exports = Province;
