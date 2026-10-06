const express = require('express');
const router = express.Router();
const centerAdminController = require('../controllers/centerAdmin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { restrictToOwnCenter } = require('../middleware/centerAccess.middleware');

// Apply base authentication & center restriction
router.use(
  authenticate,
  authorizeRoles('CENTER_ADMIN'),
  restrictToOwnCenter
);
// ==========================================
// CENTER USERS ROUTES
// ==========================================
router.post('/users', centerAdminController.createCenterUser);
router.get('/users', centerAdminController.getCenterUsers);
router.put('/users/:id', centerAdminController.updateCenterUser);
router.patch('/users/:id/status', centerAdminController.toggleCenterUserStatus);

// ==========================================
// LOCAL ORGANIZATIONS ROUTES
// ==========================================
router.post('/organizations', centerAdminController.createLocalOrganization);
router.get('/organizations', centerAdminController.getLocalOrganizations);
router.put('/organizations/:id', centerAdminController.updateLocalOrganization);
router.patch('/organizations/:id/status', centerAdminController.toggleOrganizationStatus);
router.patch('/organizations/:id/financials', centerAdminController.toggleFinancialReporting);
router.delete('/organizations/:id', centerAdminController.deleteLocalOrganization);

// ==========================================
// LOCAL SERVICES ROUTES
// ==========================================
router.post('/services', centerAdminController.createLocalService);
router.get('/services', centerAdminController.getLocalServices);
router.put('/services/:id', centerAdminController.updateLocalService);
router.patch('/services/:id/status', centerAdminController.toggleServiceStatus);
router.patch('/services/:id/financials', centerAdminController.toggleServiceFinancialReporting);
router.delete('/services/:id', centerAdminController.deleteLocalService);

module.exports = router;