// server/src/services/staffReport.service.js
// server/src/services/staffReport.service.js
const prisma = require('../config/db'); //

// ------------------------------------------
// Validate staff member's assigned organization
// ------------------------------------------

const assertActiveAssignedOrganization = async (user) => {
  if (!user.centerId || !user.organizationId) {
    const error = new Error(
      'You must be assigned to a center and organization.'
    );
    error.statusCode = 403;
    throw error;
  }

  const organization = await prisma.organization.findFirst({
    where: {
      id: user.organizationId,
      centerId: user.centerId,
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (!organization) {
    const error = new Error(
      'Your assigned organization is inactive or unavailable. Please contact your Center Admin.'
    );
    error.statusCode = 403;
    throw error;
  }

  return organization;
};
// Fetch local organization details for logged-in STAFF
// const getMyOrganization = async (user) => {
//   if (!user.organizationId) {
//     throw new Error('User is not assigned to any local organization.');
//   }

// Fetch local organization details for logged-in STAFF
const getMyOrganization = async (user) => {
  await assertActiveAssignedOrganization(user);

  const organization = await prisma.organization.findFirst({
    where: {
      id: user.organizationId,
      centerId: user.centerId,
      isActive: true,
    },
    include: {
      center: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
      globalOrganization: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
      _count: {
        select: {
          services: true,
        },
      },
    },
  });

  if (!organization) {
    const error = new Error(
      'Your assigned organization is inactive or unavailable. Please contact your Center Admin.'
    );
    error.statusCode = 403;
    throw error;
  }

  return organization;
};

// Fetch local services belonging to the staff member's organization
// Fetch active services belonging to the staff member's organization
const getMyServices = async (user) => {
  await assertActiveAssignedOrganization(user);

  return prisma.service.findMany({
    where: {
      organizationId: user.organizationId,
      isActive: true,
    },
    include: {
      globalService: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });
};

const isWithinEditWindow = (reportDate) => {
  const now = new Date();
  const dateOfReport = new Date(reportDate);
  const diffInHours = Math.abs(now - dateOfReport) / (1000 * 60 * 60);
  return diffInHours <= 48;
};

const createReport = async (user, data) => {
  const { reportDate, items } = data;

 await assertActiveAssignedOrganization(user);

  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new Error('At least one report item (service entry) is required.');
  }

  // Parse ISO date string (YYYY-MM-DD)
  const parsedDate = new Date(reportDate);
  if (isNaN(parsedDate.getTime())) {
    throw new Error('Invalid reportDate provided. Expected format: YYYY-MM-DD.');
  }

  // --- RESTRICTION 1: Strict Date Validation (Yesterday or Today Only) ---
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const submittedDateStr = parsedDate.toISOString().split('T')[0];

  if (submittedDateStr !== todayStr && submittedDateStr !== yesterdayStr) {
    throw new Error(
      `Reports can only be submitted for today (${todayStr}) or yesterday (${yesterdayStr}). Submitted date: ${submittedDateStr}`
    );
  }

  // --- RESTRICTION 2: Prevent Duplicate Daily Submissions ---
  const existingReport = await prisma.dailyReport.findUnique({
    where: {
      submittedById_reportDate: {
        submittedById: user.id,
        reportDate: parsedDate,
      },
    },
  });

  if (existingReport) {
    throw new Error(`Daily report for ${submittedDateStr} has already been submitted.`);
  }

// Fetch active services belonging to the assigned organization
const activeServices = await prisma.service.findMany({
  where: {
    organizationId: user.organizationId,
    isActive: true,
  },
  select: {
    id: true,
    name: true,
    moneyReportingEnabled: true,
  },
});

if (activeServices.length === 0) {
  throw new Error('No active services configured for your organization.');
}

// Map active services for validation
const validServiceMap = new Map(
  activeServices.map((service) => [
    service.id,
    {
      name: service.name,
      moneyReportingEnabled: service.moneyReportingEnabled,
    },
  ])
);

// Prepare only the services actually performed
const submittedServiceIds = new Set();

const preparedItems = items.map((item) => {
  const serviceId = item.serviceId || item.localServiceId;

  if (!serviceId) {
    throw new Error('Every report item must have a service ID.');
  }

  if (submittedServiceIds.has(serviceId)) {
    throw new Error(`Duplicate report entry for service ID: ${serviceId}.`);
  }

  submittedServiceIds.add(serviceId);

  const service = validServiceMap.get(serviceId);

  if (!service) {
    throw new Error(
      `Service ID ${serviceId} is inactive or does not belong to your organization.`
    );
  }

  const count = Number(item.serviceCount);

  if (
    item.serviceCount === '' ||
    item.serviceCount === null ||
    item.serviceCount === undefined ||
    !Number.isInteger(count) ||
    count <= 0
  ) {
    throw new Error(
      `Service count must be a positive whole number for "${service.name}".`
    );
  }

  let moneyReceived = null;

  if (service.moneyReportingEnabled) {
    const rawMoney = item.moneyReceived;

    // Revenue is optional
    if (
      rawMoney !== '' &&
      rawMoney !== null &&
      rawMoney !== undefined
    ) {
      const money = Number(rawMoney);

      if (!Number.isFinite(money) || money < 0) {
        throw new Error(
          `Revenue for "${service.name}" must be zero or greater.`
        );
      }

      moneyReceived = money;
    }
  }

  return {
    serviceId,
    serviceCount: count,
    moneyReceived,
  };
});

  // Transaction: Create DailyReport and nested ReportItems
  return prisma.dailyReport.create({
    data: {
      centerId: user.centerId,
      organizationId: user.organizationId,
      submittedById: user.id,
      reportDate: parsedDate,
      items: {
        createMany: {
          data: preparedItems,
        },
      },
    },
    include: {
      items: {
        include: {
          service: {
            select: { id: true, name: true, code: true },
          },
        },
      },
    },
  });
};

// 2. GET STAFF MEMBER'S SUBMITTED REPORTS
const getMyReports = async (user, query = {}) => {
  const { page = 1, limit = 10, startDate, endDate } = query;
  const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const whereClause = {
    submittedById: user.id,
  };

  if (startDate || endDate) {
    whereClause.reportDate = {};
    if (startDate) whereClause.reportDate.gte = new Date(startDate);
    if (endDate) whereClause.reportDate.lte = new Date(endDate);
  }

  const [reports, total] = await prisma.$transaction([
    prisma.dailyReport.findMany({
      where: whereClause,
      skip,
      take: parseInt(limit, 10),
      orderBy: { reportDate: 'desc' },
      include: {
        center: { select: { id: true, name: true } },
        organization: { select: { id: true, name: true } },
        items: {
          include: {
            service: { select: { id: true, name: true, code: true,moneyReportingEnabled: true
             } },
          },
        },
      },
    }),
    prisma.dailyReport.count({ where: whereClause }),
  ]);

  return {
    reports,
    meta: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages: Math.ceil(total / parseInt(limit, 10)),
    },
  };
};

// 3. UPDATE DAILY REPORT & REPORT ITEMS (WITH 2-DAY EDIT WINDOW RESTRICTION)
const updateReport = async (user, reportId, data) => {
    await assertActiveAssignedOrganization(user);
  // Validate incoming body payload
  if (!data || !data.items || !Array.isArray(data.items) || data.items.length === 0) {
    throw new Error('At least one report item (service entry) is required to update.');
  }

  const { items } = data;

  // 1. Fetch existing report
  const report = await prisma.dailyReport.findUnique({
    where: { id: reportId },
    include: { items: true },
  });

  if (!report) {
    throw new Error('Daily report not found.');
  }

  // 2. Check Ownership
if (report.submittedById !== user.id) {
  const error = new Error('Unauthorized: You can only edit your own reports.');
  error.statusCode = 403;
  throw error;
}

if (
  report.centerId !== user.centerId ||
  report.organizationId !== user.organizationId
) {
  const error = new Error(
    'You can only edit reports belonging to your currently assigned organization.'
  );
  error.statusCode = 403;
  throw error;
}

  // 3. Validate 2-Day Edit Window
  if (!isWithinEditWindow(report.reportDate)) {
    throw new Error('Edit window closed. Reports can only be edited within 48 hours of report date.');
  }

  // 4. Fetch valid active service IDs under user's organization
// Fetch active services belonging to the assigned organization
const validServices = await prisma.service.findMany({
  where: {
    organizationId: user.organizationId,
    isActive: true,
  },
  select: {
    id: true,
    name: true,
    moneyReportingEnabled: true,
  },
});

const validServiceMap = new Map(
  validServices.map((service) => [
    service.id,
    {
      name: service.name,
      moneyReportingEnabled: service.moneyReportingEnabled,
    },
  ])
);

const submittedServiceIds = new Set();

const preparedItems = items.map((item) => {
  const serviceId = item.serviceId || item.localServiceId;

  if (!serviceId) {
    throw new Error('Every report item must have a service ID.');
  }

  if (submittedServiceIds.has(serviceId)) {
    throw new Error(`Duplicate report entry for service ID: ${serviceId}.`);
  }

  submittedServiceIds.add(serviceId);

  const service = validServiceMap.get(serviceId);

  if (!service) {
    throw new Error(
      `Service ID ${serviceId} is inactive or does not belong to your organization.`
    );
  }

  const count = Number(item.serviceCount);

  if (
    item.serviceCount === '' ||
    item.serviceCount === null ||
    item.serviceCount === undefined ||
    !Number.isInteger(count) ||
    count <= 0
  ) {
    throw new Error(
      `Service count must be a positive whole number for "${service.name}".`
    );
  }

  let moneyReceived = null;

  if (service.moneyReportingEnabled) {
    const rawMoney = item.moneyReceived;

    if (
      rawMoney !== '' &&
      rawMoney !== null &&
      rawMoney !== undefined
    ) {
      const money = Number(rawMoney);

      if (!Number.isFinite(money) || money < 0) {
        throw new Error(
          `Revenue for "${service.name}" must be zero or greater.`
        );
      }

      moneyReceived = money;
    }
  }

  return {
    reportId,
    serviceId,
    serviceCount: count,
    moneyReceived,
  };
});

  // 6. Transaction: Replace existing ReportItems with updated ones
  return prisma.$transaction(async (tx) => {
    // Delete existing items
    await tx.reportItem.deleteMany({
      where: { reportId },
    });

    // Re-create updated items
    await tx.reportItem.createMany({
      data: preparedItems,
    });

    // Return full updated report structure
    return tx.dailyReport.findUnique({
      where: { id: reportId },
      include: {
        items: {
          include: {
            service: { select: { id: true, name: true, code: true } },
          },
        },
      },
    });
  });
};
module.exports = {
  // ... existing exports
  createReport,
  getMyReports,
  updateReport,
  getMyOrganization,
  getMyServices,
};