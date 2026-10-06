const superManagerService = require('../services/superManager.service');

const getDashboard = async (req, res, next) => {
  try {
    const data = await superManagerService.getGlobalDashboardSummary(req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getCenterComparison = async (req, res, next) => {
  try {
    const data = await superManagerService.compareCenters(req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getOrganizationComparison = async (req, res, next) => {
  try {
    const data = await superManagerService.compareGlobalOrganizations(req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboard,
  getCenterComparison,
  getOrganizationComparison,
};