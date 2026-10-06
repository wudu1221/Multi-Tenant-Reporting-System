
const centerAdminService = require('../services/centerAdmin.service');

// ==========================================
// USER MANAGEMENT
// ==========================================

// Center Admin's center comes ONLY from the
// authenticated user. Never trust req.body or req.query.
const getCenterId = (req) => req.user?.centerId;

// ==========================================
// USER MANAGEMENT
// ==========================================

const createCenterUser = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);

    const user = await centerAdminService.createCenterUser(
      centerId,
      req.body
    );

    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
};

const getCenterUsers = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);

    const users = await centerAdminService.getCenterUsers(
      centerId
    );

    res.json(users);
  } catch (err) {
    next(err);
  }
};

const updateCenterUser = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);

    const updatedUser = await centerAdminService.updateCenterUser(
      centerId,
      req.params.id,
      req.body,
      req.user.id
    );

    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};

const toggleCenterUserStatus = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'isActive must be a boolean.',
      });
    }

    const result =
      await centerAdminService.toggleCenterUserStatus(
        centerId,
        req.params.id,
        isActive,
        req.user.id
      );

    res.json(result);
  } catch (err) {
    next(err);
  }
};


// ==========================================
// LOCAL ORGANIZATIONS MANAGEMENT
// ==========================================

const createLocalOrganization = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const org = await centerAdminService.createLocalOrganization(centerId, req.body);
    res.status(201).json(org);
  } catch (err) {
    next(err);
  }
};

const getLocalOrganizations = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const orgs = await centerAdminService.getLocalOrganizations(centerId);
    res.json(orgs);
  } catch (err) {
    next(err);
  }
};

const updateLocalOrganization = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const updatedOrg = await centerAdminService.updateLocalOrganization(
      centerId,
      req.params.id,
      req.body
    );
    res.json(updatedOrg);
  } catch (err) {
    next(err);
  }
};

const toggleOrganizationStatus = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be a boolean.' });
    }

    const result = await centerAdminService.toggleOrganizationStatus(
      centerId,
      req.params.id,
      isActive
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const deleteLocalOrganization = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    await centerAdminService.deleteLocalOrganization(centerId, req.params.id);
    res.json({ message: 'Organization deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

const toggleFinancialReporting = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const { moneyReportingEnabled } = req.body;

    if (typeof moneyReportingEnabled !== 'boolean') {
      return res.status(400).json({ message: 'moneyReportingEnabled must be a boolean.' });
    }

    const updatedOrg = await centerAdminService.toggleFinancialReporting(
      centerId,
      req.params.id,
      moneyReportingEnabled
    );
    res.json(updatedOrg);
  } catch (err) {
    next(err);
  }
};

// ==========================================
// LOCAL SERVICES MANAGEMENT
// ==========================================

const createLocalService = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const service = await centerAdminService.createLocalService(centerId, req.body);
    res.status(201).json(service);
  } catch (err) {
    next(err);
  }
};

const getLocalServices = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const services = await centerAdminService.getLocalServices(centerId);
    res.json(services);
  } catch (err) {
    next(err);
  }
};

const updateLocalService = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const updatedService = await centerAdminService.updateLocalService(
      centerId,
      req.params.id,
      req.body
    );
    res.json(updatedService);
  } catch (err) {
    next(err);
  }
};

const toggleServiceStatus = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be a boolean.' });
    }

    const result = await centerAdminService.toggleServiceStatus(
      centerId,
      req.params.id,
      isActive
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const deleteLocalService = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    await centerAdminService.deleteLocalService(centerId, req.params.id);
    res.json({ message: 'Service deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

const toggleServiceFinancialReporting = async (req, res, next) => {
  try {
    const centerId = getCenterId(req);
    const { moneyReportingEnabled } = req.body;

    if (typeof moneyReportingEnabled !== 'boolean') {
      return res.status(400).json({ message: 'moneyReportingEnabled must be a boolean.' });
    }

    const updatedService = await centerAdminService.toggleServiceFinancialReporting(
      centerId,
      req.params.id,
      moneyReportingEnabled
    );
    res.json(updatedService);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  // Users
  createCenterUser,
  getCenterUsers,
  updateCenterUser,
  toggleCenterUserStatus,
  // Local Organizations
  createLocalOrganization,
  getLocalOrganizations,
  updateLocalOrganization,
  toggleOrganizationStatus,
  deleteLocalOrganization,
  toggleFinancialReporting,
  // Local Services
  createLocalService,
  getLocalServices,
  updateLocalService,
  toggleServiceStatus,
  deleteLocalService,
  toggleServiceFinancialReporting,
};