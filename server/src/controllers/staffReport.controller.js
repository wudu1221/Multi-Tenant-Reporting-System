// server/src/controllers/staffReport.controller.js
const staffReportService = require('../services/staffReport.service');

const getMyOrganization = async (req, res, next) => {
  try {
    const organization = await staffReportService.getMyOrganization(req.user);
    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (err) {
    next(err);
  }
};

const getMyServices = async (req, res, next) => {
  try {
    const services = await staffReportService.getMyServices(req.user);
    res.status(200).json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (err) {
    next(err);
  }
};
const createReport = async (req, res, next) => {
  try {
    const report = await staffReportService.createReport(req.user, req.body);
    res.status(201).json({
      success: true,
      message: 'Daily report created successfully.',
      data: report,
    });
  } catch (err) {
    // Passes service errors directly to Express global error handling middleware
    next(err);
  }
};

const getMyReports = async (req, res, next) => {
  try {
    const result = await staffReportService.getMyReports(req.user, req.query);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

const updateReport = async (req, res, next) => {
  try {
    const updatedReport = await staffReportService.updateReport(req.user, req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Daily report updated successfully.',
      data: updatedReport,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  // ... existing exports
  createReport,
  getMyReports,
  updateReport,
  getMyOrganization,
  getMyServices,
};