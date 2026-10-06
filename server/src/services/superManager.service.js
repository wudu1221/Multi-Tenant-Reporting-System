const prisma = require('../config/db');
const { getDateRange } = require('../utils/dateRange.util');

class SuperManagerService {
  /**
   * System-wide All-Center Dashboard Summary
   */
  async getGlobalDashboardSummary(query) {
    const { period, startDate, endDate, centerId } = query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Build filter: optional filter by specific centerId or query all centers
    const reportWhere = {
      reportDate: { gte: start, lte: end },
    };
    if (centerId) {
      reportWhere.centerId = centerId;
    }

    const reportItems = await prisma.reportItem.findMany({
      where: { report: reportWhere },
      select: {
        serviceCount: true,
        moneyReceived: true,
        report: {
          select: {
            center: { select: { id: true, name: true, code: true } },
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            globalServiceId: true,
            globalService: { select: { id: true, name: true, code: true } },
            organization: {
              select: {
                id: true,
                name: true,
                globalOrganizationId: true,
                globalOrganization: { select: { id: true, name: true, code: true } },
              },
            },
          },
        },
      },
    });

    let totalServicesServed = 0;
    let totalMoneyReceived = 0;
    const centerMap = new Map();
    const globalOrgMap = new Map();
    const globalServiceMap = new Map();

    for (const item of reportItems) {
      const count = item.serviceCount || 0;
      const money = item.moneyReceived ? parseFloat(item.moneyReceived) : 0;

      totalServicesServed += count;
      totalMoneyReceived += money;

      // 1. Rollup by Center
      const c = item.report.center;
      if (!centerMap.has(c.id)) {
        centerMap.set(c.id, { id: c.id, name: c.name, code: c.code, totalServices: 0, totalMoney: 0 });
      }
      const centerEntry = centerMap.get(c.id);
      centerEntry.totalServices += count;
      centerEntry.totalMoney += money;

      // 2. Rollup by Global Organization (if mapped)
      const gOrg = item.service.organization.globalOrganization;
      const gOrgKey = gOrg ? gOrg.id : 'UNMAPPED_ORG';
      const gOrgName = gOrg ? gOrg.name : 'Unmapped Organizations';

      if (!globalOrgMap.has(gOrgKey)) {
        globalOrgMap.set(gOrgKey, { id: gOrgKey, name: gOrgName, totalServices: 0, totalMoney: 0 });
      }
      const gOrgEntry = globalOrgMap.get(gOrgKey);
      gOrgEntry.totalServices += count;
      gOrgEntry.totalMoney += money;

      // 3. Rollup by Global Service (if mapped)
      const gSvc = item.service.globalService;
      const gSvcKey = gSvc ? gSvc.id : 'UNMAPPED_SERVICE';
      const gSvcName = gSvc ? gSvc.name : 'Unmapped Services';

      if (!globalServiceMap.has(gSvcKey)) {
        globalServiceMap.set(gSvcKey, { id: gSvcKey, name: gSvcName, totalServices: 0, totalMoney: 0 });
      }
      const gSvcEntry = globalServiceMap.get(gSvcKey);
      gSvcEntry.totalServices += count;
      gSvcEntry.totalMoney += money;
    }

    return {
      period: period || 'daily',
      dateRange: { start, end },
      summary: {
        totalServicesServed,
        totalMoneyReceived,
        activeCentersCount: centerMap.size,
      },
      topCenters: Array.from(centerMap.values()).sort((a, b) => b.totalServices - a.totalServices).slice(0, 5),
      topGlobalOrganizations: Array.from(globalOrgMap.values()).sort((a, b) => b.totalServices - a.totalServices).slice(0, 5),
      topGlobalServices: Array.from(globalServiceMap.values()).sort((a, b) => b.totalServices - a.totalServices).slice(0, 5),
    };
  }

  /**
   * Cross-Center Comparison (Ranking All 11 Centers)
   */
  async compareCenters(query) {
    const { period, startDate, endDate } = query;
    const { start, end } = getDateRange(period, startDate, endDate);

    const centers = await prisma.center.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        reports: {
          where: { reportDate: { gte: start, lte: end } },
          select: {
            items: {
              select: { serviceCount: true, moneyReceived: true },
            },
          },
        },
      },
    });

    return centers.map((center) => {
      let totalServices = 0;
      let totalMoney = 0;
      let totalReportsSubmitted = center.reports.length;

      center.reports.forEach((report) => {
        report.items.forEach((item) => {
          totalServices += item.serviceCount || 0;
          totalMoney += item.moneyReceived ? parseFloat(item.moneyReceived) : 0;
        });
      });

      return {
        id: center.id,
        name: center.name,
        code: center.code,
        totalReportsSubmitted,
        totalServicesServed: totalServices,
        totalMoneyReceived: totalMoney,
      };
    }).sort((a, b) => b.totalServicesServed - a.totalServicesServed);
  }

  /**
   * Global Organization Comparison Across Centers
   */
  async compareGlobalOrganizations(query) {
    const { period, startDate, endDate } = query;
    const { start, end } = getDateRange(period, startDate, endDate);

    const globalOrgs = await prisma.globalOrganization.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        organizations: {
          select: {
            id: true,
            center: { select: { id: true, name: true } },
            services: {
              select: {
                reportItems: {
                  where: { report: { reportDate: { gte: start, lte: end } } },
                  select: { serviceCount: true, moneyReceived: true },
                },
              },
            },
          },
        },
      },
    });

    return globalOrgs.map((gOrg) => {
      let totalServices = 0;
      let totalMoney = 0;
      const centerBreakdown = new Map();

      gOrg.organizations.forEach((localOrg) => {
        const centerId = localOrg.center.id;
        const centerName = localOrg.center.name;

        if (!centerBreakdown.has(centerId)) {
          centerBreakdown.set(centerId, { centerId, centerName, totalServices: 0, totalMoney: 0 });
        }
        const cEntry = centerBreakdown.get(centerId);

        localOrg.services.forEach((service) => {
          service.reportItems.forEach((item) => {
            const count = item.serviceCount || 0;
            const money = item.moneyReceived ? parseFloat(item.moneyReceived) : 0;
            totalServices += count;
            totalMoney += money;
            cEntry.totalServices += count;
            cEntry.totalMoney += money;
          });
        });
      });

      return {
        globalOrganizationId: gOrg.id,
        name: gOrg.name,
        code: gOrg.code,
        totalServicesServed: totalServices,
        totalMoneyReceived: totalMoney,
        participatingCentersCount: Array.from(centerBreakdown.values()).filter(c => c.totalServices > 0).length,
        centerBreakdown: Array.from(centerBreakdown.values()),
      };
    });
  }
}

module.exports = new SuperManagerService();