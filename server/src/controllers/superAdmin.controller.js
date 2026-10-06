// server/src/controllers/superAdmin.controller.js
const superAdminService = require('../services/superAdmin.service');

const createCenter = async (req, res, next) => {
  try {
    const center = await superAdminService.createCenter(req.body);
    res.status(201).json(center);
  } catch (err) {
    next(err);
  }
};

const getCenters = async (req, res, next) => {
  try {
    const centers = await superAdminService.getCenters();
    res.json(centers);
  } catch (err) {
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const user = await superAdminService.createUser(req.body);
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
};
const getUsers = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const search = req.query.search || '';
    const result = await superAdminService.getUsers(page, limit, search);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role, centerId, organizationId } = req.body;
    const updatedUser = await superAdminService.updateUserRole(
      req.params.id,
      role,
      centerId,
      organizationId
    );
    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};
const updateUser = async (req, res, next) => {
  try {
    const updatedUser = await superAdminService.updateUser(
      req.params.id,
      req.body,
      req.user.id
    );

    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};
const toggleUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'isActive must be a boolean.',
      });
    }

    const result = await superAdminService.toggleUserStatus(
      req.params.id,
      isActive,
      req.user.id
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
};

const createGlobalOrg = async (req, res, next) => {
  try {
    const globalOrg = await superAdminService.createGlobalOrg(req.body);
    res.status(201).json(globalOrg);
  } catch (err) {
    next(err);
  }
};

const createGlobalService = async (req, res, next) => {
  try {
    const globalService = await superAdminService.createGlobalService(req.body);
    res.status(201).json(globalService);
  } catch (err) {
    next(err);
  }
};
const getGlobalOrgs = async (req, res, next) => {
  try {
    const globalOrgs = await superAdminService.getGlobalOrgs();
    res.json(globalOrgs);
  } catch (err) {
    next(err);
  }
};

const getGlobalServices = async (req, res, next) => {
  try {
    const globalServices = await superAdminService.getGlobalServices();
    res.json(globalServices);
  } catch (err) {
    next(err);
  }
};

const getAuditLogs = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const logs = await superAdminService.getAuditLogs(page);
    res.json(logs);
  } catch (err) {
    next(err);
  }
};
const updateCenter = async (req, res, next) => {
  try {
    const updatedCenter = await superAdminService.updateCenter(req.params.id, req.body);
    res.json(updatedCenter);
  } catch (err) {
    next(err);
  }
};

const toggleCenterStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive field must be a boolean value.' });
    }

    const center = await superAdminService.toggleCenterStatus(req.params.id, isActive);
    res.json(center);
  } catch (err) {
    next(err);
  }
};
const updateGlobalOrg = async (req, res, next) => {
  try {
    const updated = await superAdminService.updateGlobalOrg(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deleteGlobalOrg = async (req, res, next) => {
  try {
    await superAdminService.deleteGlobalOrg(req.params.id);
    res.json({ message: 'Global Organization deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const updateGlobalService = async (req, res, next) => {
  try {
    const updated = await superAdminService.updateGlobalService(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deleteGlobalService = async (req, res, next) => {
  try {
    await superAdminService.deleteGlobalService(req.params.id);
    res.json({ message: 'Global Service deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers,
  updateUser,
  toggleUserStatus,
  createCenter,
  getCenters,
  createUser,
  updateUserRole,
  createGlobalOrg,
  createGlobalService,
  getGlobalOrgs,
  getGlobalServices,
  getAuditLogs,
  updateCenter,
  toggleCenterStatus,
  updateGlobalOrg,
  deleteGlobalOrg,
  updateGlobalService,
  deleteGlobalService,
};