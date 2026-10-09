
import { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  BarChart2,
  DollarSign,
} from 'lucide-react';

import api from '../../services/api/axios';

import LoadingState from '../../components/common/LoadingState';

import StaffWelcomeBanner from '../../components/staff/StaffWelcomeBanner';
import StaffTimeRangeFilter from '../../components/staff/StaffTimeRangeFilter';
import StaffMetricCard from '../../components/staff/StaffMetricCard';
import StaffActivityChart from '../../components/staff/StaffActivityChart';
import StaffRecentActivity from '../../components/staff/StaffRecentActivity';

export default function StaffDashboard() {
  const [reports, setReports] = useState([]);
  const [timeRange, setTimeRange] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/reports/my-reports');

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.reports || [];

      setReports(data);
    } catch (err) {
      console.error(
        'Failed to load staff dashboard stats:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------
  // Check if submitted today
  // ----------------------------------

  const hasSubmittedToday = useMemo(() => {
    const todayStr = new Date()
      .toISOString()
      .split('T')[0];

    return reports.some((r) => {
      const rDate = r.reportDate || r.date;

      return (
        rDate &&
        new Date(rDate)
          .toISOString()
          .split('T')[0] === todayStr
      );
    });
  }, [reports]);

  // ----------------------------------
  // Filter reports
  // ----------------------------------

  const filteredReports = useMemo(() => {
    const now = new Date();

    return reports.filter((r) => {
      const rawDate = r.reportDate || r.date;

      if (!rawDate) {
        return false;
      }

      const reportDate = new Date(rawDate);

      if (timeRange === 'week') {
        const sevenDaysAgo = new Date();

        sevenDaysAgo.setDate(
          now.getDate() - 7
        );

        return reportDate >= sevenDaysAgo;
      }

      if (timeRange === 'month') {
        return (
          reportDate.getMonth() === now.getMonth() &&
          reportDate.getFullYear() ===
            now.getFullYear()
        );
      }

      return true;
    });
  }, [reports, timeRange]);

  // ----------------------------------
  // Calculate totals
  // ----------------------------------

  const totals = useMemo(() => {
    return filteredReports.reduce(
      (acc, report) => {
        (report.items || []).forEach((item) => {
          acc.services +=
            item.serviceCount || 0;

          acc.revenue +=
            parseFloat(item.moneyReceived) || 0;
        });

        return acc;
      },
      {
        services: 0,
        revenue: 0,
      }
    );
  }, [filteredReports]);

  // ----------------------------------
  // Prepare chart data
  // ----------------------------------

  const chartData = useMemo(() => {
    const sorted = [...filteredReports].sort(
      (a, b) =>
        new Date(
          a.reportDate || a.date
        ) -
        new Date(
          b.reportDate || b.date
        )
    );

    return sorted.map((report) => {
      const rawDate =
        report.reportDate || report.date;

      const dateLabel = rawDate
        ? new Date(rawDate).toLocaleDateString(
            undefined,
            {
              month: 'short',
              day: 'numeric',
            }
          )
        : 'N/A';

      const dayServices = (
        report.items || []
      ).reduce(
        (sum, item) =>
          sum + (item.serviceCount || 0),
        0
      );

      const dayRevenue = (
        report.items || []
      ).reduce(
        (sum, item) =>
          sum +
          (parseFloat(item.moneyReceived) || 0),
        0
      );

      return {
        date: dateLabel,
        Services: dayServices,
        Revenue: dayRevenue,
      };
    });
  }, [filteredReports]);

  // ----------------------------------
  // Loading
  // ----------------------------------

  if (loading) {
    return (
      <LoadingState message="Loading dashboard metrics..." />
    );
  }

  // ----------------------------------
  // Page
  // ----------------------------------

  return (
    <div
      className="
        mx-auto
        w-full
        max-w-6xl
        space-y-6
        text-slate-900
        dark:text-slate-100
        transition-colors
        duration-200
      "
    >
      {/* Welcome */}
      <StaffWelcomeBanner />

      {/* Metrics */}
      <section className="space-y-4">
        <StaffTimeRangeFilter
          timeRange={timeRange}
          setTimeRange={setTimeRange}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Today's Status */}
          <StaffMetricCard
            label="Today's Status"
            value={
              hasSubmittedToday
                ? 'Submitted'
                : 'Pending'
            }
            icon={
              hasSubmittedToday
                ? CheckCircle2
                : Clock
            }
            iconClassName={
              hasSubmittedToday
                ? 'bg-green-100 text-green-600 dark:bg-green-950/60 dark:text-green-400'
                : 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
            }
          />

          {/* Total Services */}
          <StaffMetricCard
            label="Total Services"
            value={totals.services.toLocaleString()}
            icon={BarChart2}
            iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
          />

          {/* Total Revenue */}
          <StaffMetricCard
            label="Total Revenue"
            value={`${totals.revenue.toLocaleString()} ETB`}
            icon={DollarSign}
            iconClassName="bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
          />
        </div>
      </section>

      {/* Chart */}
      <StaffActivityChart
        chartData={chartData}
      />

      {/* Recent Activity */}
      <StaffRecentActivity
        reports={reports}
      />
    </div>
  );
}
