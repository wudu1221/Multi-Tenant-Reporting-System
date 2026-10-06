const express = require('express');
const router = express.Router();
const exportController = require('../controllers/export.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');

// Apply authentication middleware to all export routes
router.use(authenticate);

// Manager Export Endpoints (Own Center Scope)
router.get('/manager/excel', authorizeRoles('MANAGER'), exportController.exportManagerExcel);
router.get('/manager/pdf', authorizeRoles('MANAGER'), exportController.exportManagerPdf);

// Super Manager Export Endpoints (System-Wide Scope)
router.get('/super-manager/excel', authorizeRoles('SUPER_MANAGER'), exportController.exportSuperManagerExcel);
router.get('/super-manager/pdf', authorizeRoles('SUPER_MANAGER'), exportController.exportSuperManagerPdf);

module.exports = router;