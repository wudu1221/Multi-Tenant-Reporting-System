const express = require('express');
const router = express.Router();
const superManagerController = require('../controllers/superManager.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Strictly guard to SUPER_MANAGER role
router.use(authenticate);
router.use(authorizeRoles('SUPER_MANAGER'));

// GET /api/super-manager/dashboard?period=daily|weekly|monthly|custom&centerId=OPTIONAL
router.get('/dashboard', superManagerController.getDashboard);

// GET /api/super-manager/center-comparison
router.get('/center-comparison', superManagerController.getCenterComparison);

// GET /api/super-manager/organization-comparison
router.get('/organization-comparison', superManagerController.getOrganizationComparison);

module.exports = router;