// controllers/dashboardController.js
const userController = require('../controllers/userController');
const User = require('../models/userModel');

const authenticateUser = (redirectPath = '/login') => (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect(redirectPath);
};


const authorize = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Fetch complete role data from DB
      const userRole = req.user.role_name;
            
      if (!userRole.includes(allowedRoles)) {
        return res.status(403).json({ 
          message: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
        });
      }

      // Attach role permissions to request
      req.rolePermissions = userRole.permissions; 
      next();
      
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
    }
  };
};

module.exports = {
  authenticateUser,
  authorize
};