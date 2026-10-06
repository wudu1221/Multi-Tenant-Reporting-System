// server/src/routes/staffReport.routes.js
const express = require("express");
const router = express.Router();
const staffReportController = require("../controllers/staffReport.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

// Apply auth middleware - restricted to STAFF role
router.use(authenticate, authorizeRoles("STAFF"));

// Metadata endpoints for report forms
router.get("/my-organization", staffReportController.getMyOrganization);
router.get("/my-services", staffReportController.getMyServices);
router.post("/create", staffReportController.createReport);
router.get("/my-reports", staffReportController.getMyReports);
router.put("/:id", staffReportController.updateReport);

module.exports = router;
