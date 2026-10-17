const prisma = require('../config/db');
const bcrypt = require('bcryptjs');

// ==========================================
// USER MANAGEMENT
// ==========================================

const CENTER_ADMIN_MANAGED_ROLES = ['MANAGER', 'STAFF'];

const assertManagedRole = (role) => {
  if (!CENTER_ADMIN_MANAGED_ROLES.includes(role)) {
    const error = new Error(
      'Center Admin can manage only Manager and Staff accounts.'
    );
    error.statusCode = 403;
    throw error;
  }
};

// ------------------------------------------
// Validate organization
// ------------------------------------------
// ------------------------------------------
// Validate organization
// ------------------------------------------

const validateOrganization = async (centerId, organizationId) => {
  if (!organizationId) {
    return null;
  }

  const organization = await prisma.organization.findFirst({
    where: {
      id: organizationId,
      centerId,
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (!organization) {
    const error = new Error(
      'The selected organization is inactive or does not belong to your center.'
    );
    error.statusCode = 400;
    throw error;
  }

  return organization.id;
};

// ------------------------------------------
// Create MANAGER or STAFF in this center
// ------------------------------------------

const createCenterUser = async (centerId, userData) => {
  if (!centerId) {
    const error = new Error(
      'Center Admin is not assigned to a center.'
    );
    error.statusCode = 403;
    throw error;
  }

  const {
    password,
    fullName,
    username,
    email,
    role,
    organizationId,
  } = userData;

  // Only MANAGER and STAFF can be created
  assertManagedRole(role);

  if (!password) {
    const error = new Error('Password is required.');
    error.statusCode = 400;
    throw error;
  }

  if (!fullName?.trim() || !username?.trim() || !email?.trim()) {
    const error = new Error(
      'Full name, username, and email are required.'
    );
    error.statusCode = 400;
    throw error;
  }

  // MANAGER cannot have an organization
  if (role === 'MANAGER' && organizationId) {
    const error = new Error(
      'Managers cannot be assigned to an organization.'
    );
    error.statusCode = 400;
    throw error;
  }

  // STAFF may have an organization,
  // but it must belong to this center.
  const validatedOrganizationId =
    role === 'STAFF'
      ? await validateOrganization(centerId, organizationId)
      : null;

  const passwordHash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      fullName: fullName.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role,
      centerId,

      // MANAGER = always null
      // STAFF = validated organization or null
      organizationId: validatedOrganizationId,
    },

    select: {
      id: true,
      fullName: true,
      username: true,
      email: true,
      role: true,
      centerId: true,
      organizationId: true,
      isActive: true,
      createdAt: true,
    },
  });
};

// ------------------------------------------
// Get only MANAGER and STAFF in own center
// ------------------------------------------

const getCenterUsers = async (centerId) => {
  if (!centerId) {
    const error = new Error(
      'Center Admin is not assigned to a center.'
    );
    error.statusCode = 403;
    throw error;
  }

  return prisma.user.findMany({
    where: {
      centerId,
      role: {
        in: CENTER_ADMIN_MANAGED_ROLES,
      },
    },

    select: {
      id: true,
      email: true,
      fullName: true,
      username: true,
      role: true,
      isActive: true,

      organization: {
        select: {
          id: true,
          name: true,
        },
      },

      createdAt: true,
    },

    orderBy: {
      createdAt: 'desc',
    },
  });
};

// ------------------------------------------
// Update MANAGER or STAFF in own center
// ------------------------------------------

// const updateCenterUser = async (
//   centerId,
//   userId,
//   data,
//   currentUserId
// ) => {
//   if (!centerId) {
//     const error = new Error(
//       'Center Admin is not assigned to a center.'
//     );
//     error.statusCode = 403;
//     throw error;
//   }

//   // Never allow editing your own account here
//   if (userId === currentUserId) {
//     const error = new Error(
//       'You cannot edit your own account here.'
//     );
//     error.statusCode = 403;
//     throw error;
//   }

//   const user = await prisma.user.findFirst({
//     where: {
//       id: userId,
//       centerId,
//       role: {
//         in: CENTER_ADMIN_MANAGED_ROLES,
//       },
//     },

//     select: {
//       id: true,
//       role: true,
//       centerId: true,
//       organizationId: true,
//     },
//   });

//   if (!user) {
//     const error = new Error(
//       'User not found or you do not have permission to manage this user.'
//     );
//     error.statusCode = 404;
//     throw error;
//   }

//   // If role is supplied, validate it.
//   const role = data.role ?? user.role;

//   assertManagedRole(role);

//   // ------------------------------------------
//   // Organization rules
//   // ------------------------------------------

//   let organizationId = user.organizationId;

//   if (role === 'MANAGER') {
//     // Manager can NEVER have an organization
//     organizationId = null;
//   } else if (data.organizationId !== undefined) {
//     // STAFF organization must belong to this center
//     organizationId = await validateOrganization(
//       centerId,
//       data.organizationId
//     );
//   }

//   return prisma.user.update({
//     where: {
//       id: userId,
//     },

//     data: {
//       ...(data.fullName !== undefined && {
//         fullName: data.fullName.trim(),
//       }),

//       ...(data.username !== undefined && {
//         username: data.username.trim().toLowerCase(),
//       }),

//       ...(data.email !== undefined && {
//         email: data.email.trim().toLowerCase(),
//       }),

//       // Allow only MANAGER ↔ STAFF
//       role,

//       // MANAGER = null
//       // STAFF = validated organization
//       organizationId,

//       // IMPORTANT:
//       // No centerId field here.
//       // Center Admin cannot move users to another center.
//     },

//     select: {
//       id: true,
//       fullName: true,
//       username: true,
//       email: true,
//       role: true,
//       centerId: true,
//       organizationId: true,
//       isActive: true,
//     },
//   });
// };
const updateCenterUser = async (
  centerId,
  userId,
  data,
  currentUserId
) => {
  if (!centerId) {
    const error = new Error(
      'Center Admin is not assigned to a center.'
    );
    error.statusCode = 403;
    throw error;
  }

  // Never allow editing your own account here
  if (userId === currentUserId) {
    const error = new Error(
      'You cannot edit your own account here.'
    );
    error.statusCode = 403;
    throw error;
  }

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      centerId,
      role: {
        in: CENTER_ADMIN_MANAGED_ROLES,
      },
    },
    select: {
      id: true,
      role: true,
      centerId: true,
      organizationId: true,
    },
  });

  if (!user) {
    const error = new Error(
      'User not found or you do not have permission to manage this user.'
    );
    error.statusCode = 404;
    throw error;
  }

  // Validate the role
  const role = data.role ?? user.role;
  assertManagedRole(role);

  // Organization rules
  let organizationId = user.organizationId;

  if (role === 'MANAGER') {
    // Managers cannot have an organization
    organizationId = null;
  } else if (data.organizationId !== undefined) {
    // STAFF organization must belong to this center
    organizationId = await validateOrganization(
      centerId,
      data.organizationId
    );
  }

  // Build the update data
  const updateData = {
    ...(data.fullName !== undefined && {
      fullName: data.fullName.trim(),
    }),

    ...(data.username !== undefined && {
      username: data.username.trim().toLowerCase(),
    }),

    ...(data.email !== undefined && {
      email: data.email.trim().toLowerCase(),
    }),

    role,
    organizationId,

    // Never allow a Center Admin to move users
    // to another center.
  };

  // Update the password ONLY if a new password was provided
  if (
    typeof data.password === 'string' &&
    data.password.length > 0
  ) {
    updateData.passwordHash = await bcrypt.hash(
      data.password,
      10
    );
  }

  return prisma.user.update({
    where: {
      id: userId,
    },

    data: updateData,

    select: {
      id: true,
      fullName: true,
      username: true,
      email: true,
      role: true,
      centerId: true,
      organizationId: true,
      isActive: true,
    },
  });
};


// ------------------------------------------
// Activate / deactivate MANAGER or STAFF
// ------------------------------------------

const toggleCenterUserStatus = async (
  centerId,
  userId,
  isActive,
  currentUserId
) => {
  if (!centerId) {
    const error = new Error(
      'Center Admin is not assigned to a center.'
    );
    error.statusCode = 403;
    throw error;
  }

  // Center Admin cannot change own status
  if (userId === currentUserId) {
    const error = new Error(
      'You cannot deactivate or change the status of your own account.'
    );
    error.statusCode = 403;
    throw error;
  }

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      centerId,
      role: {
        in: CENTER_ADMIN_MANAGED_ROLES,
      },
    },

    select: {
      id: true,
      role: true,
      centerId: true,
    },
  });

  if (!user) {
    const error = new Error(
      'User not found or you do not have permission to manage this user.'
    );
    error.statusCode = 404;
    throw error;
  }

  return prisma.user.update({
    where: {
      id: userId,
    },

    data: {
      isActive,
    },

    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      centerId: true,
      isActive: true,
    },
  });
}

// ==========================================
// LOCAL ORGANIZATIONS MANAGEMENT
// ==========================================

const createLocalOrganization = async (centerId, data) => {
  const { name, code, globalOrganizationId, moneyReportingEnabled } = data;

  if (globalOrganizationId) {
    const globalOrg = await prisma.globalOrganization.findUnique({
      where: { id: globalOrganizationId },
    });
    if (!globalOrg) throw new Error('Invalid Global Organization ID provided.');
  }

  return prisma.organization.create({
    data: {
      centerId,
      name,
      code,
      globalOrganizationId: globalOrganizationId || null,
      moneyReportingEnabled: Boolean(moneyReportingEnabled),
    },
  });
};

const getLocalOrganizations = async (centerId) => {
  return prisma.organization.findMany({
    where: { centerId },
    include: {
      globalOrganization: true,
      _count: { select: { services: true } },
    },
    orderBy: { name: 'asc' },
  });
};

const updateLocalOrganization = async (centerId, organizationId, data) => {
  const org = await prisma.organization.findFirst({
    where: { id: organizationId, centerId },
  });
  if (!org) throw new Error('Organization not found in your assigned center.');

  return prisma.organization.update({
    where: { id: organizationId },
    data: {
      name: data.name,
      code: data.code,
      globalOrganizationId: data.globalOrganizationId || null,
    },
  });
};

const toggleOrganizationStatus = async (centerId, organizationId, isActive) => {
  const org = await prisma.organization.findFirst({
    where: { id: organizationId, centerId },
  });
  if (!org) throw new Error('Organization not found in your assigned center.');

  return prisma.organization.update({
    where: { id: organizationId },
    data: { isActive },
  });
};

const deleteLocalOrganization = async (centerId, organizationId) => {
  const org = await prisma.organization.findFirst({
    where: { id: organizationId, centerId },
  });
  if (!org) throw new Error('Organization not found in your assigned center.');

  return prisma.organization.delete({
    where: { id: organizationId },
  });
};

const toggleFinancialReporting = async (centerId, organizationId, moneyReportingEnabled) => {
  const org = await prisma.organization.findFirst({
    where: { id: organizationId, centerId },
  });
  if (!org) throw new Error('Organization not found in your center.');

  return prisma.organization.update({
    where: { id: organizationId },
    data: { moneyReportingEnabled },
  });
};

// ==========================================
// LOCAL SERVICES MANAGEMENT
// ==========================================

const createLocalService = async (centerId, data) => {
  const { organizationId, globalServiceId, name, code, moneyReportingEnabled } = data;

  const org = await prisma.organization.findFirst({
    where: { id: organizationId, centerId },
  });
  if (!org) throw new Error('Organization not found in your assigned center.');

  if (globalServiceId) {
    const globalSvc = await prisma.globalService.findUnique({
      where: { id: globalServiceId },
    });
    if (!globalSvc) throw new Error('Invalid Global Service ID provided.');
  }

  return prisma.service.create({
    data: {
      organizationId,
      globalServiceId: globalServiceId || null,
      name,
      code,
      moneyReportingEnabled: Boolean(moneyReportingEnabled),
    },
  });
};

const getLocalServices = async (centerId) => {
  return prisma.service.findMany({
    where: {
      organization: {
        centerId: centerId,
      },
    },
    include: {
      organization: {
        select: { id: true, name: true, code: true },
      },
      globalService: {
        select: { id: true, name: true, code: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

const updateLocalService = async (centerId, serviceId, data) => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      organization: { centerId },
    },
  });
  if (!service) throw new Error('Service not found in your assigned center.');

  if (data.organizationId) {
    const org = await prisma.organization.findFirst({
      where: { id: data.organizationId, centerId },
    });
    if (!org) throw new Error('Target organization not found in your assigned center.');
  }

  return prisma.service.update({
    where: { id: serviceId },
    data: {
      name: data.name,
      code: data.code,
      organizationId: data.organizationId,
      globalServiceId: data.globalServiceId || null,
    },
  });
};

const toggleServiceStatus = async (centerId, serviceId, isActive) => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      organization: { centerId },
    },
  });
  if (!service) throw new Error('Service not found in your assigned center.');

  return prisma.service.update({
    where: { id: serviceId },
    data: { isActive },
  });
};

const deleteLocalService = async (centerId, serviceId) => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      organization: { centerId },
    },
  });
  if (!service) throw new Error('Service not found in your assigned center.');

  return prisma.service.delete({
    where: { id: serviceId },
  });
};

const toggleServiceFinancialReporting = async (centerId, serviceId, moneyReportingEnabled) => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      organization: { centerId },
    },
  });
  if (!service) throw new Error('Service not found in your assigned center.');

  return prisma.service.update({
    where: { id: serviceId },
    data: { moneyReportingEnabled },
  });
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