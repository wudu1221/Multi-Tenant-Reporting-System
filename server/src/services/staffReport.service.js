// server/src/services/staffReport.service.js
// server/src/services/staffReport.service.js
const prisma = require('../config/db'); //
// Fetch local organization details for logged-in STAFF
const getMyOrganization = async (user) => {
  if (!user.organizationId) {
    throw new Error('User is not assigned to any local organization.');
  }

  const organization = await prisma.organization.findUnique({
    where: { id: user.organizationId },
    include: {
      center: {
        select: { id: true, name: true, code: true }
      },
      globalOrganization: {
        select: { id: true, name: true, code: true }
      },
      _count: {
        select: { services: true }
      }
    }
  });

  if (!organization || !organization.isActive) {
    throw new Error('Assigned organization is either inactive or does not exist.');
  }

  return organization;
};

// Fetch local services belonging to the staff member's organization
const getMyServices = async (user) => {
  if (!user.organizationId) {
    throw new Error('User is not assigned to any local organization.');
  }

  return prisma.service.findMany({
    where: {
      organizationId: user.organizationId,
      isActive: true, // Only return active local services for data entry
    },
    include: {
      globalService: {
        select: { id: true, name: true, code: true }
      }
    },
    orderBy: { name: 'asc' }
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

  if (!user.centerId || !user.organizationId) {
    throw new Error('User must belong to a Center and Organization to submit reports.');
  }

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

  // Fetch all active services for the user's organization
  const activeServices = await prisma.service.findMany({
    where: {
      organizationId: user.organizationId,
      isActive: true,
    },
    select: { id: true, name: true, moneyReportingEnabled: true },
  });

  if (activeServices.length === 0) {
    throw new Error('No active services configured for your organization.');
  }

  // --- RESTRICTION 3: Ensure Every Active Service Has Required Fields Filled ---
  const submittedMap = new Map();
  items.forEach((item) => {
    const targetId = item.serviceId || item.localServiceId;
    if (targetId) {
      submittedMap.set(targetId, item);
    }
  });

  for (const svc of activeServices) {
    const item = submittedMap.get(svc.id);

    // Ensure item exists in payload
    if (!item) {
      throw new Error(`Missing required report entry for active service: "${svc.name}".`);
    }

    // Check serviceCount
    const count = parseInt(item.serviceCount, 10);
    if (isNaN(count) || item.serviceCount === '' || item.serviceCount === null || item.serviceCount === undefined) {
      throw new Error(`Service count is required for "${svc.name}".`);
    }

    // Check moneyReceived if financial reporting is enabled
    if (svc.moneyReportingEnabled) {
      const money = parseFloat(item.moneyReceived);
      if (isNaN(money) || item.moneyReceived === '' || item.moneyReceived === null || item.moneyReceived === undefined) {
        throw new Error(`Revenue value is required for "${svc.name}".`);
      }
    }
  }

  const validServiceMap = new Map(activeServices.map((s) => [s.id, s.moneyReportingEnabled]));

  // Build items array for database insert
  const preparedItems = items.map((item) => {
    const targetServiceId = item.serviceId || item.localServiceId;

    if (!validServiceMap.has(targetServiceId)) {
      throw new Error(`Service ID ${targetServiceId} is invalid or does not belong to your organization.`);
    }

    const isMoneyAllowed = validServiceMap.get(targetServiceId);

    return {
      serviceId: targetServiceId,
      serviceCount: parseInt(item.serviceCount, 10) || 0,
      moneyReceived: isMoneyAllowed ? parseFloat(item.moneyReceived) || 0 : null,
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
    throw new Error('Unauthorized: You can only edit your own reports.');
  }

  // 3. Validate 2-Day Edit Window
  if (!isWithinEditWindow(report.reportDate)) {
    throw new Error('Edit window closed. Reports can only be edited within 48 hours of report date.');
  }

  // 4. Fetch valid active service IDs under user's organization
  const validServices = await prisma.service.findMany({
    where: { organizationId: user.organizationId, isActive: true },
    select: { id: true, moneyReportingEnabled: true },
  });

  const validServiceMap = new Map(validServices.map((s) => [s.id, s.moneyReportingEnabled]));

  // 5. Validate & prepare items outside transaction (fail-fast)
  const preparedItems = items.map((item) => {
    if (!validServiceMap.has(item.serviceId)) {
      throw new Error(`Service ID ${item.serviceId} is invalid or does not belong to your organization.`);
    }

    const isMoneyAllowed = validServiceMap.get(item.serviceId);

    return {
      reportId,
      serviceId: item.serviceId,
      serviceCount: parseInt(item.serviceCount, 10),
      moneyReceived: isMoneyAllowed && item.moneyReceived ? parseFloat(item.moneyReceived) : null,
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