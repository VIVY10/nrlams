const roles = require('../models/roleModel');
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const { matchedData } = require('express-validator');

const Role = {
  // Create a new role
  createRole: async (req, res) => {
    const data = matchedData()
    const { role_name, category_id } = data;
    try {
      await roles.createRole(role_name, category_id);
      res.status(201).json({ message: 'Role created successfully' });
    } catch (error) {
      // console.error('Error creating role:', error);
      res.status(500).json({ error: 'Failed to create role' });
    }
  },

  // Create a new role category
  createRoleCategory: async (req, res) => {
    const data = matchedData(req)
    const { category_name } = data;
    try {
      await roles.createRoleCategory(category_name);
      res.status(201).json({ message: 'Role category created successfully' });
    } catch (error) {
      // console.error('Error creating role category:', error);
      res.status(500).json({ error: 'Failed to create role category' });
    }
  },

  // Get all roles
  getRoles: async (_req, res) => {
    try {
      const results = await roles.getUserRoles();
      res.json(results);
    } catch (error) {
      // console.error('Error fetching roles:', error);
      res.status(500).json({ error: 'Failed to fetch roles' });
    }
  },

  // Get all role categories
  getRoleCategories: async (_req, res) => {
    try {
      const categories = await roles.getRoleCategories();
      return categories;
    } catch (err) {
      // console.error('Error fetching role categories:', err);
      // res.status(500).json({ error: 'Failed to fetch role categories' });
      throw err
    }
  },


  // Get a single role by ID
  getRoleById: async (role_id) => {
    try {
      const results = await roles.getRoleById(role_id);
      return results;
    } catch (error) {
      // console.error(error);
      throw error
    }
  },

  // Get a single role category by ID
  getRoleCategoryById: async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
      const category = await roles.getRoleCategoryById(id);
      res.json(category);
    } catch (error) {
      // console.error('Error fetching role category:', error);
      res.status(500).json({ error: 'Failed to fetch role category' });
    }
  },

  // Delete a role
  deleteRole: async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
      await roles.deleteRole(id);
      res.json({ message: 'Role deleted successfully' });
    } catch (error) {
      // console.error('Error deleting role:', error);
      res.status(500).json({ error: 'Failed to delete role' });
    }
  },

  // Delete a role category
  deleteRoleCategory: async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
      await roles.deleteRoleCategory(id);
      res.json({ message: 'Role category deleted successfully' });
    } catch (error) {
      // console.error('Error deleting role category:', error);
      res.status(500).json({ error: 'Failed to delete role category' });
    }
  }
};

module.exports = Role;
