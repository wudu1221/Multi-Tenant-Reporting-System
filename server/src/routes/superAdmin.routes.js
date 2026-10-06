const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdmin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Apply base authentication
router.use(authenticate);

// Global Taxonomy Routes (CENTER_ADMIN can read templates, SUPER_ADMIN has full access)
router.get(
  '/global-organizations',
  authorizeRoles('SUPER_ADMIN', 'CENTER_ADMIN'),
  superAdminController.getGlobalOrgs
);
router.get(
  '/global-services',
  authorizeRoles('SUPER_ADMIN', 'CENTER_ADMIN'),
  superAdminController.getGlobalServices
);

// Apply strict SUPER_ADMIN middleware for all remaining management endpoints
router.use(authorizeRoles('SUPER_ADMIN'));

// Centers Management
router.post('/centers', superAdminController.createCenter);
router.get('/centers', superAdminController.getCenters);
router.put('/centers/:id', superAdminController.updateCenter);
router.patch('/centers/:id/status', superAdminController.toggleCenterStatus);

// Users Management
router.post('/users', superAdminController.createUser);
router.get('/users', superAdminController.getUsers);
router.put('/users/:id', superAdminController.updateUser);
router.patch('/users/:id/role', superAdminController.updateUserRole);
router.patch('/users/:id/status', superAdminController.toggleUserStatus);

// Global Taxonomy Mutations
router.post('/global-organizations', superAdminController.createGlobalOrg);
router.put('/global-organizations/:id', superAdminController.updateGlobalOrg);
router.delete('/global-organizations/:id', superAdminController.deleteGlobalOrg);

router.post('/global-services', superAdminController.createGlobalService);
router.put('/global-services/:id', superAdminController.updateGlobalService);
router.delete('/global-services/:id', superAdminController.deleteGlobalService);

// System Audit Logs
router.get('/audit-logs', superAdminController.getAuditLogs);

module.exports = router;