
import React, { useEffect, useState } from 'react';

import { superAdminService } from '../../services/superAdminService';

import DashboardHeader from '../../components/dashboard/DashboardHeader';
import StatCard from '../../components/dashboard/StatCard';
import QuickActions from '../../components/dashboard/QuickActions';
import RecentActivity from '../../components/dashboard/RecentActivity';

const QUICK_ACTIONS = [
  {
    title: 'Centers Management',
    description: 'Manage Addis Mesob centers',
    to: '/super-admin/centers',
    icon: 'centers',
  },
  {
    title: 'User & Role Setup',
    description: 'Manage system administrators',
    to: '/super-admin/users',
    icon: 'users',
  },
  {
    title: 'Global Organizations',
    description: 'Manage global organization taxonomy',
    to: '/super-admin/global-orgs',
    icon: 'organizations',
  },
  {
    title: 'Global Services',
    description: 'Manage global service definitions',
    to: '/super-admin/global-services',
    icon: 'services',
  },
];

export default function SuperAdminDashboard() {
  const [metrics, setMetrics] = useState({
    totalCenters: 0,
    totalUsers: 0,
    totalGlobalOrgs: 0,
    totalGlobalServices: 0,
    totalAuditLogs: 0,
  });

  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [
        centers,
        usersData,
        globalOrgs,
        globalServices,
        auditLogsData,
      ] = await Promise.all([
        superAdminService.getCenters(),
        superAdminService.getUsers(1, 1),
        superAdminService.getGlobalOrgs(),
        superAdminService.getGlobalServices(),
        superAdminService.getAuditLogs(1, 5),
      ]);

      setMetrics({
        totalCenters: centers?.length || 0,
        totalUsers: usersData?.total || 0,
        totalGlobalOrgs: globalOrgs?.length || 0,
        totalGlobalServices: globalServices?.length || 0,
        totalAuditLogs: auditLogsData?.total || 0,
      });

      setRecentLogs(auditLogsData?.logs || []);
    } catch (err) {
      console.error(
        'Failed to load dashboard summary metrics:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        mx-auto
        max-w-7xl
        space-y-6
        p-4
        sm:p-6

        text-slate-900
        dark:text-slate-100

        transition-colors
        duration-200
      "
    >
      {/* Header */}
      <DashboardHeader
        title="Super Admin Dashboard"
        description="System Overview & Central Control"
      />

      {/* Summary Cards */}
      <section
        aria-label="System summary"
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-2
          sm:gap-4
          lg:grid-cols-3
          xl:grid-cols-5
        "
      >
        <StatCard
          title="Centers"
          value={metrics.totalCenters}
          description="Registered centers"
          linkText="Manage Centers"
          to="/super-admin/centers"
          icon="centers"
          loading={loading}
        />

        <StatCard
          title="System Users"
          value={metrics.totalUsers}
          description="Administrator accounts"
          linkText="Manage Users"
          to="/super-admin/users"
          icon="users"
          loading={loading}
        />

        <StatCard
          title="Global Organizations"
          value={metrics.totalGlobalOrgs}
          description="Global organization types"
          linkText="View Taxonomy"
          to="/super-admin/global-orgs"
          icon="organizations"
          loading={loading}
        />

        <StatCard
          title="Global Services"
          value={metrics.totalGlobalServices}
          description="Available service definitions"
          linkText="View Services"
          to="/super-admin/global-services"
          icon="services"
          loading={loading}
        />

        <StatCard
          title="Audit Events"
          value={metrics.totalAuditLogs}
          description="Recorded system events"
          linkText="View Logs"
          to="/super-admin/audit-logs"
          icon="audit"
          loading={loading}
        />
      </section>

      {/* Dashboard Content */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <QuickActions
          title="Quick Navigation"
          description="Frequently used administration areas"
          actions={QUICK_ACTIONS}
        />

        <div className="lg:col-span-2">
          <RecentActivity
            title="Recent Audit Activities"
            viewAllTo="/super-admin/audit-logs"
            viewAllText="View All Logs"
            activities={recentLogs}
            loading={loading}
            emptyMessage="No recent activity found."
          />
        </div>
      </section>
    </div>
  );
}
