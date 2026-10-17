const express = require('express');
const router = express.Router();
const managerController = require('../controllers/manager.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Apply auth & role guards
router.use(authenticate);
router.use(authorizeRoles('MANAGER'));

// GET /api/manager/dashboard?period=daily|weekly|monthly|custom&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/dashboard', managerController.getDashboard);

// GET /api/manager/organization-performance
router.get('/organization-performance', managerController.getOrganizationPerformance);
router.get(
  '/reporting-compliance',
  managerController.getDailyReportingCompliance
);
// GET /api/manager/staff-performance
router.get('/staff-performance', managerController.getStaffPerformance);

module.exports = router;