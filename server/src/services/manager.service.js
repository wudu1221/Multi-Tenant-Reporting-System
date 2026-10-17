const prisma = require('../config/db');
const { getDateRange } = require('../utils/dateRange.util');

class ManagerService {
  /**
   * Summary Dashboard Data (Cards, Top Orgs, Top Services)
   */
  async getDashboardSummary(centerId, query) {
    const { period, startDate, endDate } = query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Fetch report items for this center within period
    const reportItems = await prisma.reportItem.findMany({
      where: {
        report: {
          centerId: centerId,
          reportDate: {
            gte: start,
            lte: end,
          },
        },
      },
      select: {
        serviceCount: true,
        moneyReceived: true,
        service: {
          select: {
            id: true,
            name: true,
            code: true,
            organization: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
    });

    // Count Active Organizations and Staff in Center
    const activeOrganizationsCount = await prisma.organization.count({
      where: { centerId, isActive: true },
    });

    const activeStaffCount = await prisma.user.count({
      where: { centerId, role: 'STAFF', isActive: true },
    });

    // 1. Rollup totals
    let totalServicesServed = 0;
    let totalMoneyReceived = 0;
    const orgMap = new Map();
    const serviceMap = new Map();

    for (const item of reportItems) {
      const count = item.serviceCount || 0;
      const money = item.moneyReceived ? parseFloat(item.moneyReceived) : 0;

      totalServicesServed += count;
      totalMoneyReceived += money;

      // Group by Local Organization
      const orgId = item.service.organization.id;
      if (!orgMap.has(orgId)) {
        orgMap.set(orgId, {
          id: orgId,
          name: item.service.organization.name,
          code: item.service.organization.code,
          totalServices: 0,
          totalMoney: 0,
        });
      }
      const orgEntry = orgMap.get(orgId);
      orgEntry.totalServices += count;
      orgEntry.totalMoney += money;

      // Group by Local Service
      const serviceId = item.service.id;
      if (!serviceMap.has(serviceId)) {
        serviceMap.set(serviceId, {
          id: serviceId,
          name: item.service.name,
          code: item.service.code,
          organizationName: item.service.organization.name,
          totalServices: 0,
          totalMoney: 0,
        });
      }
      const serviceEntry = serviceMap.get(serviceId);
      serviceEntry.totalServices += count;
      serviceEntry.totalMoney += money;
    }

    // Top Organizations & Services sorted by totalServices count
    const topOrganizations = Array.from(orgMap.values())
      .sort((a, b) => b.totalServices - a.totalServices)
      .slice(0, 10);

    const topServices = Array.from(serviceMap.values())
      .sort((a, b) => b.totalServices - a.totalServices)
      .slice(0, 5);

    return {
      period: period || 'daily',
      dateRange: { start, end },
      summary: {
        totalServicesServed,
        totalMoneyReceived,
        activeOrganizationsCount,
        activeStaffCount,
      },
      topOrganizations,
      topServices,
    };
  }

  /**
   * Organization Performance & Service Drill-down within Center
   */
  async getOrganizationPerformance(centerId, query) {
    const { period, startDate, endDate } = query;
    const { start, end } = getDateRange(period, startDate, endDate);

    const orgs = await prisma.organization.findMany({
      where: { centerId, isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        moneyReportingEnabled: true,
        availableFrom: true,
        services: {
          select: {
            id: true,
            name: true,
            code: true,
            moneyReportingEnabled: true,
            reportItems: {
              where: {
                report: {
                  centerId: centerId,
                  reportDate: { gte: start, lte: end },
                },
              },
              select: {
                serviceCount: true,
                moneyReceived: true,
              },
            },
          },
        },
      },
    });

    return orgs.map((org) => {
      let orgTotalServices = 0;
      let orgTotalMoney = 0;

      const servicesDetail = org.services.map((svc) => {
        const svcTotalServices = svc.reportItems.reduce((acc, curr) => acc + curr.serviceCount, 0);
        const svcTotalMoney = svc.reportItems.reduce(
          (acc, curr) => acc + (curr.moneyReceived ? parseFloat(curr.moneyReceived) : 0),
          0
        );

        orgTotalServices += svcTotalServices;
        orgTotalMoney += svcTotalMoney;

        return {
          id: svc.id,
          name: svc.name,
          code: svc.code,
          moneyReportingEnabled: svc.moneyReportingEnabled,
          totalServicesServed: svcTotalServices,
          totalMoneyReceived: svcTotalMoney,
        };
      });

      return {
        id: org.id,
        name: org.name,
        code: org.code,
        moneyReportingEnabled: org.moneyReportingEnabled,
        availableFrom: org.availableFrom,
        totalServicesServed: orgTotalServices,
        totalMoneyReceived: orgTotalMoney,
        services: servicesDetail,
      };
    });
  }

  /**
   * Daily Reporting Compliance
   * Shows which active staff members submitted a report
   * for the selected Ethiopian calendar date.
   */
  async getDailyReportingCompliance(centerId, query) {
    const { startDate, endDate } = query;

    // Compliance is for one date, not a date range.
    const selectedDate = startDate || endDate;

    // if (!selectedDate) {
    //   throw new Error(
    //     'A selected date is required for reporting compliance.'
    //   );
    // }
  const { start, end } = selectedDate
    ? getDateRange('custom', selectedDate, selectedDate)
    : getDateRange('daily');

    // const { start, end } = getDateRange(
    //   'custom',
    //   selectedDate,
    //   selectedDate
    // );

    // Staff who are currently expected to report.
    const expectedStaff = await prisma.user.findMany({
      where: {
        centerId,
        role: 'STAFF',
        isActive: true,
        organizationId: { not: null },
        organization: {
          is: {
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        fullName: 'asc',
      },
    });

    // Reports for the center and selected date.
    const reports = await prisma.dailyReport.findMany({
      where: {
        centerId,
        reportDate: {
          gte: start,
          lte: end,
        },
      },
      select: {
        id: true,
        submittedById: true,
        reportDate: true,
        organizationId: true,
      },
    });

    const reportsByStaffId = new Map(
      reports.map((report) => [report.submittedById, report])
    );

    const staff = expectedStaff.map((member) => {
      const report = reportsByStaffId.get(member.id);

      return {
        staffId: member.id,
        fullName: member.fullName,
        email: member.email,
        organizationId: member.organization.id,
        organizationName: member.organization.name,
        status: report ? 'SUBMITTED' : 'MISSING',
        reportId: report?.id || null,
      };
    });

    const submittedCount = staff.filter(
      (member) => member.status === 'SUBMITTED'
    ).length;

    const expectedCount = staff.length;
    const missingCount = expectedCount - submittedCount;

    return {
      dateRange: { start, end },
      summary: {
        expectedCount,
        submittedCount,
        missingCount,
        submissionRate:
          expectedCount === 0
            ? 0
            : Number(
                ((submittedCount / expectedCount) * 100).toFixed(2)
              ),
      },
      staff,
    };
  }

  /**
   * Staff Performance and Comparison within Center
   */
  async getStaffPerformance(centerId, query) {
    const { period, startDate, endDate } = query;
    const { start, end } = getDateRange(period, startDate, endDate);

    const staffMembers = await prisma.user.findMany({
      where: {
        centerId: centerId,
        role: 'STAFF',
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        organization: {
          select: { id: true, name: true },
        },
        reports: {
          where: {
            reportDate: { gte: start, lte: end },
          },
          select: {
            id: true,
            reportDate: true,
            items: {
              select: {
                serviceCount: true,
                moneyReceived: true,
              },
            },
          },
        },
      },
    });

    return staffMembers.map((staff) => {
      let totalServices = 0;
      let totalMoney = 0;
      const totalReportsSubmitted = staff.reports.length;

      staff.reports.forEach((report) => {
        report.items.forEach((item) => {
          totalServices += item.serviceCount || 0;
          totalMoney += item.moneyReceived ? parseFloat(item.moneyReceived) : 0;
        });
      });

      return {
        id: staff.id,
        fullName: staff.fullName,
        email: staff.email,
        organization: staff.organization ? staff.organization.name : 'Unassigned',
        totalReportsSubmitted,
        totalServicesServed: totalServices,
        totalMoneyReceived: totalMoney,
      };
    });
  }
}

module.exports = new ManagerService();