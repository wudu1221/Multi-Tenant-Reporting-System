
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import ReportFilters from '../../components/common/ReportFilters';
import { formatToEthiopian } from '../../utils/ethiopianDate.util';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export default function ManagerDashboardPage() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [filters, setFilters] = useState({
    period: 'daily',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (
      filters.period === 'custom' &&
      (!filters.startDate || !filters.endDate)
    ) {
      return;
    }

    fetchDashboard();
  }, [filters]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const res = await managerService.getDashboard(filters);
      const data = res?.data ? res.data : res;

      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load manager dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const summary = dashboardData?.summary || {};
  const organizationData = dashboardData?.topOrganizations || [];

  // Prevent exporting when the selected period has no visible report activity.
  // A backend report count is preferable for detecting submitted zero-value reports.
  const hasReportData =
    organizationData.length > 0 ||
    Number(summary.totalServicesServed || 0) > 0 ||
    Number(summary.totalMoneyReceived || 0) > 0;

  const handleExport = async (type) => {
    if (loading) return;

    if (!hasReportData) {
      alert('There are no submitted reports to export for the selected period.');
      return;
    }

    try {
      setExporting(true);

      const blob =
        type === 'excel'
          ? await managerService.exportExcel(filters)
          : await managerService.exportPdf(filters);

      // Avoid downloading an empty response.
      if (!blob || blob.size === 0) {
        alert('No report data is available to export for this period.');
        return;
      }

      const url = window.URL.createObjectURL(
        new Blob([blob])
      );

      const link = document.createElement('a');
      link.href = url;

      link.setAttribute(
        'download',
        `center-report-${filters.period}.${
          type === 'excel' ? 'xlsx' : 'pdf'
        }`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export report:', err);
      alert('Failed to generate export file.');
    } finally {
      setExporting(false);
    }
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const pieColors = [
    '#2563eb',
    '#059669',
    '#d97706',
    '#dc2626',
    '#7c3aed',
  ];

  const cardClass =
    'min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900';

  const headingClass =
    'font-bold text-slate-900 dark:text-white';

  const secondaryTextClass =
    'text-slate-500 dark:text-slate-400';

  const chartEmptyClass =
    'flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400';

  return (
    <div className="mx-auto space-y-4 p-3 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:space-y-6 sm:p-4 lg:p-6">

      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Center Dashboard
          </h1>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Overview of service performance and activity in your center.
          </p>

          {dashboardData?.dateRange && (
            <div className="mt-2">
              <span className="inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-0.5 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 sm:text-xs">
                <span>EC Range:</span>
                <span>
                  {formatToEthiopian(dashboardData.dateRange.start)}
                </span>
                <span>to</span>
                <span>
                  {formatToEthiopian(dashboardData.dateRange.end)}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Export Actions */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            disabled={exporting || loading || !hasReportData}
            onClick={() => handleExport('excel')}
            title={
              !hasReportData
                ? 'No report activity is available for this period'
                : 'Export report to Excel'
            }
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
          >
            {exporting
              ? 'Exporting...'
              : !hasReportData && !loading
                ? 'No Data to Export'
                : 'Export Excel'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
        <ReportFilters
          filters={filters}
          onFilterChange={setFilters}
        />
      </div>

      {/* Loading */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 sm:p-12">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400" />
          Loading performance data...
        </div>
      ) : (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">

            {/* Total Services */}
            <div className={cardClass}>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Services Served
              </p>

              <h3 className="mt-1 break-words text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {Number(summary.totalServicesServed || 0).toLocaleString()}
              </h3>
            </div>

            {/* Total Money */}
            <div className={cardClass}>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Money Received
              </p>

              <h3 className="mt-1 break-words text-xl font-bold text-blue-600 dark:text-blue-400 sm:text-2xl">
                ETB {formatMoney(summary.totalMoneyReceived)}
              </h3>
            </div>

            {/* Organizations */}
            <div className={cardClass}>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Active Organizations
              </p>

              <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {Number(summary.activeOrganizationsCount || 0).toLocaleString()}
              </h3>
            </div>

            {/* Staff */}
            <div className={cardClass}>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Reporting Staff Members
              </p>

              <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {Number(summary.activeStaffCount || 0).toLocaleString()}
              </h3>
            </div>
          </div>

          {/* Top Performing Organizations */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 p-4 dark:border-slate-800">
              <h2 className={`text-sm sm:text-base ${headingClass}`}>
                Top Performing Organizations
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Service totals and revenue for the selected period.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300 sm:text-xs">
                  <tr>
                    <th className="px-4 py-3">Organization</th>
                    <th className="px-4 py-3">Services Rendered</th>
                    <th className="px-4 py-3">Total Revenue (ETB)</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {organizationData.map((org, index) => (
                    <tr
                      key={org.id || index}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
                    >
                      <td className="px-4 py-3 font-medium">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/manager/detailed?orgId=${org.id}`)
                          }
                          className="break-words text-left font-semibold text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {org.name}
                        </button>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700 dark:text-slate-300">
                        {Number(org.totalServices || 0).toLocaleString()}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-700 dark:text-slate-300">
                        {formatMoney(org.totalMoney)}
                      </td>
                    </tr>
                  ))}

                  {organizationData.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                      >
                        No activity recorded for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">

            {/* Bar Chart */}
            <div className={`${cardClass} p-3 sm:p-4`}>
              <h3 className={`mb-4 text-sm ${headingClass}`}>
                Services Rendered by Organization
              </h3>

              <div className="h-72 sm:h-80">
                {organizationData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={organizationData}
                      margin={{
                        top: 10,
                        right: 10,
                        left: 0,
                        bottom: 30,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#64748b"
                        opacity={0.25}
                      />

                      <XAxis
                        dataKey="name"
                        angle={-25}
                        textAnchor="end"
                        interval={0}
                        height={60}
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
                        axisLine={{ stroke: '#64748b' }}
                        tickLine={{ stroke: '#64748b' }}
                      />

                      <YAxis
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
                        width={45}
                        axisLine={{ stroke: '#64748b' }}
                        tickLine={{ stroke: '#64748b' }}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                        }}
                        labelStyle={{ color: '#f8fafc' }}
                        formatter={(value) => [
                          Number(value).toLocaleString(),
                          'Services',
                        ]}
                      />

                      <Bar
                        dataKey="totalServices"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className={chartEmptyClass}>
                    No service activity recorded for this period.
                  </div>
                )}
              </div>
            </div>

            {/* Pie Chart */}
            <div className={`${cardClass} p-3 sm:p-4`}>
              <h3 className={`mb-4 text-sm ${headingClass}`}>
                Top 10 Services by Organization
              </h3>

              <div className="h-72 sm:h-80">
                {organizationData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={organizationData}
                        dataKey="totalServices"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        outerRadius="65%"
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                        labelLine
                      >
                        {organizationData.map((org, index) => (
                          <Cell
                            key={`cell-${org.id || index}`}
                            fill={pieColors[index % pieColors.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                        }}
                        labelStyle={{ color: '#f8fafc' }}
                        formatter={(value) => [
                          Number(value).toLocaleString(),
                          'Services',
                        ]}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: '11px',
                          color: '#94a3b8',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className={chartEmptyClass}>
                    No service activity recorded for this period.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
