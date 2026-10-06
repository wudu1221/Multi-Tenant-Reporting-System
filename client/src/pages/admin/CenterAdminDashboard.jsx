import React, { useEffect, useState } from 'react';

import { centerAdminService } from '../../services/centerAdminService';

import DashboardHeader from '../../components/dashboard/DashboardHeader';
import StatCard from '../../components/dashboard/StatCard';
import QuickActions from '../../components/dashboard/QuickActions';

const QUICK_ACTIONS = [
  {
    title: 'Organizations',
    description: 'Manage local organizations',
    to: '/admin/organizations',
    icon: 'organizations',
  },
  {
    title: 'Services',
    description: 'Manage center services',
    to: '/admin/services',
    icon: 'services',
  },
  {
    title: 'Center Staff',
    description: 'Manage managers and staff',
    to: '/admin/staff',
    icon: 'users',
  },
];

export default function CenterAdminDashboard() {
  const [metrics, setMetrics] = useState({
    orgs: 0,
    services: 0,
    staff: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);

      const [orgs, services, users] = await Promise.all([
        centerAdminService.getOrganizations(),
        centerAdminService.getServices(),
        centerAdminService.getUsers(),
      ]);

      setMetrics({
        orgs: orgs.length,
        services: services.length,
        staff: users.length,
      });
    } catch (err) {
      console.error(
        'Failed to load center dashboard metrics:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <DashboardHeader
        title="Center Admin Dashboard"
        description="Manage local organizations, services, and center staff."
      />

      {/* Summary Cards */}
      <section
        aria-label="Center summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
      >
        <StatCard
          title="Local Organizations"
          value={metrics.orgs}
          description="Organizations in this center"
          linkText="Manage Organizations"
          to="/admin/organizations"
          icon="organizations"
          loading={loading}
        />

        <StatCard
          title="Services"
          value={metrics.services}
          description="Services available in this center"
          linkText="Manage Services"
          to="/admin/services"
          icon="services"
          loading={loading}
        />

        <StatCard
          title="Center Users"
          value={metrics.staff}
          description="Managers and staff"
          linkText="Manage Staff"
          to="/admin/staff"
          icon="users"
          loading={loading}
        />
      </section>

      {/* Quick Actions */}
      <section className="max-w-xl">
        <QuickActions
          title="Quick Navigation"
          description="Frequently used center administration areas"
          actions={QUICK_ACTIONS}
        />
      </section>
    </div>
  );
}