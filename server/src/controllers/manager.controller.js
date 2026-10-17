const managerService = require('../services/manager.service');

const getDashboard = async (req, res, next) => {
  try {
    const { period, startDate, endDate } = req.query;

    if (period === 'custom' && (!startDate || !endDate)) {
      return res.status(400).json({
        success: false,
        message: 'startDate and endDate are required when period is custom.',
      });
    }

    const centerId = req.user.centerId;
    const data = await managerService.getDashboardSummary(centerId, req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getOrganizationPerformance = async (req, res, next) => {
  try {
    const { period, startDate, endDate } = req.query;

    if (period === 'custom' && (!startDate || !endDate)) {
      return res.status(400).json({
        success: false,
        message: 'startDate and endDate are required when period is custom.',
      });
    }

    const centerId = req.user.centerId;
    const data = await managerService.getOrganizationPerformance(centerId, req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};



const getDailyReportingCompliance = async (req, res, next) => {
  try {
    const centerId = req.user.centerId;

    const data =
      await managerService.getDailyReportingCompliance(
        centerId,
        req.query
      );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
};


const getStaffPerformance = async (req, res, next) => {
  try {
    const { period, startDate, endDate } = req.query;

    if (period === 'custom' && (!startDate || !endDate)) {
      return res.status(400).json({
        success: false,
        message: 'startDate and endDate are required when period is custom.',
      });
    }

    const centerId = req.user.centerId;
    const data = await managerService.getStaffPerformance(centerId, req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDailyReportingCompliance,
  getDashboard,
  getOrganizationPerformance,
  getStaffPerformance,
};