const authenticateUser = (redirectPath = '/login') => (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  return res.redirect(redirectPath);
};

// Compare role names without regard to case or stray spaces
const normalize = (role) => String(role).trim().toLowerCase();

// Accepts authorize('PRCC'), authorize('PRCC', 'DRCC') or authorize(['PRCC', 'DRCC'])
const authorize = (...allowedRoles) => {
  const roles = allowedRoles.flat();
  const allowed = new Set(roles.map(normalize));

  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // role_name may be a string, an array or missing
    const userRoles = [user.role_name].flat().filter(Boolean);

    if (!userRoles.some((role) => allowed.has(normalize(role)))) {
      return res.status(403).json({
        message: `Access denied. Required roles: ${roles.join(', ')}`,
      });
    }

    req.userRoles = userRoles;
    return next();
  };
};

module.exports = {
  authenticateUser,
  authorize,
};