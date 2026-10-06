// server/src/middleware/centerAccess.middleware.js
const restrictToOwnCenter = (req, res, next) => {
  const { role, centerId } = req.user;

  // System-wide roles bypass local center filter
  if (role === 'SUPER_ADMIN' || role === 'SUPER_MANAGER') {
    return next();
  }

  if (!centerId) {
    return res.status(403).json({ message: 'Access denied. User is not assigned to any center.' });
  }

  // Inject target center filter onto request context safely
  req.targetCenterId = centerId;
  next();
};

module.exports = { restrictToOwnCenter };