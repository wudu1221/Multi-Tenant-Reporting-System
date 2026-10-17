// server/src/services/superAdmin.service.js
const prisma = require('../config/db');
const bcrypt = require('bcryptjs');

// Center Management
const createCenter = async (data) => prisma.center.create({ data });
const getCenters = async () => prisma.center.findMany({ include: { _count: { select: { users: true, organizations: true } } } });

// User & Role Management
// server/src/services/superAdmin.service.js

const SUPER_ADMIN_MANAGED_ROLES = [
  'SUPER_MANAGER',
  'CENTER_ADMIN',
];

// Only these roles can be managed through this service.
const assertManagedRole = (role) => {
  if (!SUPER_ADMIN_MANAGED_ROLES.includes(role)) {
    const error = new Error(
      'Super Admin can manage only Super Manager and Center Admin accounts.'
    );
    error.statusCode = 403;
    throw error;
  }
};

// List only Super Manager and Center Admin accounts.
const getUsers = async (page = 1, limit = 20, search = '') => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const where = {
    role: { in: SUPER_ADMIN_MANAGED_ROLES },
    ...(search.trim()
      ? {
          OR: [
            {
              fullName: {
                contains: search.trim(),
                mode: 'insensitive',
              },
            },
            {
              username: {
                contains: search.trim(),
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: search.trim(),
                mode: 'insensitive',
              },
            },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: safeLimit,
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        role: true,
        isActive: true,
        center: {
          select: { id: true, name: true, code: true },
        },
        organization: {
          select: { id: true, name: true, code: true },
        },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    total,
    page: safePage,
    totalPages: Math.ceil(total / safeLimit),
  };
};

// Create only Super Manager or Center Admin accounts.
const createUser = async (userData) => {
  const {
    password,
    username,
    email,
    fullName,
    role,
    centerId,
  } = userData;

  assertManagedRole(role);

  if (!password) {
    const error = new Error('Password is required.');
    error.statusCode = 400;
    throw error;
  }

  if (!username?.trim() || !email?.trim() || !fullName?.trim()) {
    const error = new Error(
      'Full name, username, and email are required.'
    );
    error.statusCode = 400;
    throw error;
  }

  // A Super Manager is a global account, not assigned to a center.
  if (role === 'SUPER_MANAGER') {
    const existingSuperManager = await prisma.user.findFirst({
      where: { role: 'SUPER_MANAGER' },
      select: { id: true },
    });

    if (existingSuperManager) {
      const error = new Error(
        'A Super Manager account already exists. Only one is allowed.'
      );
      error.statusCode = 409;
      throw error;
    }
  }

  // A Center Admin must be assigned to a center.
  if (role === 'CENTER_ADMIN') {
    if (!centerId) {
      const error = new Error(
        'A center must be selected for a Center Admin.'
      );
      error.statusCode = 400;
      throw error;
    }

    // One Center Admin per center.
    const existingCenterAdmin = await prisma.user.findFirst({
      where: {
        role: 'CENTER_ADMIN',
        centerId,
      },
      select: { id: true },
    });

    if (existingCenterAdmin) {
      const error = new Error(
        'This center already has a Center Admin.'
      );
      error.statusCode = 409;
      throw error;
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      fullName: fullName.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      role,
      centerId: role === 'CENTER_ADMIN' ? centerId : null,
      organizationId: null,
      passwordHash,
    },
    select: {
      id: true,
      fullName: true,
      username: true,
      email: true,
      role: true,
      centerId: true,
      isActive: true,
    },
  });
};

// Update only an eligible account.
// currentUserId must come from the authenticated token.
const updateUser = async (userId, data, currentUserId) => {
  if (userId === currentUserId) {
    const error = new Error(
      'You cannot edit your own account here.'
    );
    error.statusCode = 403;
    throw error;
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      centerId: true,
    },
  });

  if (!existingUser) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  assertManagedRole(existingUser.role);

  const role = data.role ?? existingUser.role;
  assertManagedRole(role);

  const centerId =
    data.centerId !== undefined
      ? data.centerId || null
      : existingUser.centerId;

  if (role === 'SUPER_MANAGER') {
    const otherSuperManager = await prisma.user.findFirst({
      where: {
        role: 'SUPER_MANAGER',
        NOT: { id: userId },
      },
      select: { id: true },
    });

    if (otherSuperManager) {
      const error = new Error(
        'A Super Manager account already exists.'
      );
      error.statusCode = 409;
      throw error;
    }
  }

  if (role === 'CENTER_ADMIN') {
    if (!centerId) {
      const error = new Error(
        'A center must be selected for a Center Admin.'
      );
      error.statusCode = 400;
      throw error;
    }

    const otherCenterAdmin = await prisma.user.findFirst({
      where: {
        role: 'CENTER_ADMIN',
        centerId,
        NOT: { id: userId },
      },
      select: { id: true },
    });

    if (otherCenterAdmin) {
      const error = new Error(
        'This center already has a Center Admin.'
      );
      error.statusCode = 409;
      throw error;
    }
  }

  // Hash a new password only when one was supplied.
  const passwordHash =
    typeof data.password === 'string' &&
    data.password.length > 0
      ? await bcrypt.hash(data.password, 12)
      : undefined;

  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.fullName !== undefined && {
        fullName: data.fullName.trim(),
      }),
      ...(data.username !== undefined && {
        username: data.username.trim().toLowerCase(),
      }),
      ...(data.email !== undefined && {
        email: data.email.trim().toLowerCase(),
      }),
      ...(passwordHash !== undefined && {
        passwordHash,
      }),
      role,
      centerId: role === 'CENTER_ADMIN' ? centerId : null,
      organizationId: null,
    },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      role: true,
      centerId: true,
      organizationId: true,
      isActive: true,
    },
  });
};


// Prevent self-deactivation and restrict targets to managed roles.
const toggleUserStatus = async (
  userId,
  isActive,
  currentUserId
) => {
  if (userId === currentUserId) {
    const error = new Error(
      'You cannot deactivate or change the status of your own account.'
    );
    error.statusCode = 403;
    throw error;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  assertManagedRole(user.role);

  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      isActive: true,
    },
  });
};



// Global Taxonomy Management
const createGlobalOrg = async (data) => prisma.globalOrganization.create({ data });
const createGlobalService = async (data) => prisma.globalService.create({ data });
const getGlobalOrgs = async () => {
  return prisma.globalOrganization.findMany({
    include: {
      globalServices: true,
    },
    orderBy: { name: 'asc' },
  });
};

// Fetch all Global Services with parent organization details
const getGlobalServices = async () => {
  return prisma.globalService.findMany({
    include: {
      globalOrganization: {
        select: { id: true, name: true, code: true },
      },
    },
    orderBy: { name: 'asc' },
  });
};
const updateCenter = async (centerId, data) => {
  return prisma.center.update({
    where: { id: centerId },
    data,
  });
};

// Toggle active/inactive status of a center
const toggleCenterStatus = async (centerId, isActive) => {
  return prisma.center.update({
    where: { id: centerId },
    data: { isActive },
  });
};
// System Audit Logs
const getAuditLogs = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { email: true, fullName: true, role: true } } },
    }),
    prisma.auditLog.count(),
  ]);
  return { logs, total, page, totalPages: Math.ceil(total / limit) };
};
const updateGlobalOrg = async (id, data) => {
  return prisma.globalOrganization.update({
    where: { id },
    data,
  });
};

const deleteGlobalOrg = async (id) => {
  return prisma.globalOrganization.delete({
    where: { id },
  });
};

// Global Service Update & Delete
const updateGlobalService = async (id, data) => {
  return prisma.globalService.update({
    where: { id },
    data,
  });
};

const deleteGlobalService = async (id) => {
  return prisma.globalService.delete({
    where: { id },
  });
};

module.exports = {
  getUsers,
  updateUser,
  toggleUserStatus,
  createCenter, 
    getCenters, 
    createUser,
    //  updateUserRole, 
     createGlobalOrg, 
     createGlobalService, 
     getAuditLogs,
     getGlobalOrgs,
  getGlobalServices,
  updateCenter,
  toggleCenterStatus,
  updateGlobalOrg,
  deleteGlobalOrg,
  updateGlobalService,
  deleteGlobalService
};