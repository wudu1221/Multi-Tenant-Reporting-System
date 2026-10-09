import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { superManagerService } from '../../services/superManagerService';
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

const CHART_COLORS = [
  '#2563eb',
  '#059669',
  '#d97706',
  '#dc2626',
  '#8b5cf6',
  '#06b6d4',
];

export default function SuperManagerDashboardPage() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [centersComparison, setCentersComparison] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [filters, setFilters] = useState({
    period: 'daily',
    startDate: '',
    endDate: '',
    centerId: '',
  });

  useEffect(() => {
    if (
      filters.period === 'custom' &&
      (!filters.startDate || !filters.endDate)
    ) {
      return;
    }

    fetchGlobalDashboard();
  }, [filters]);

  const fetchGlobalDashboard = async () => {
    try {
      setLoading(true);

      const [summaryRes, compareRes] = await Promise.all([
        superManagerService.getGlobalSummary(filters),
        superManagerService.compareCenters(filters),
      ]);

      const summaryData = summaryRes?.data
        ? summaryRes.data
        : summaryRes;

      const centersData = compareRes?.data
        ? compareRes.data
        : compareRes;

      setDashboardData(summaryData);
      setCentersComparison(
        Array.isArray(centersData) ? centersData : []
      );
    } catch (err) {
      console.error(
        'Failed to load super manager dashboard:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      setExporting(true);

      const blob =
        type === 'excel'
          ? await superManagerService.exportExcel(filters)
          : await superManagerService.exportPdf(filters);

      const url = window.URL.createObjectURL(
        new Blob([blob])
      );

      const link = document.createElement('a');
      link.href = url;

      link.setAttribute(
        'download',
        `all-centers-report-${filters.period}.${
          type === 'excel' ? 'xlsx' : 'pdf'
        }`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to generate all-center export file.');
    } finally {
      setExporting(false);
    }
  };

  const globalOrganizations =
    dashboardData?.topGlobalOrganizations || [];

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Super Manager Dashboard
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-3xl">
            System-wide overview and cross-center performance
            across all 11 centers.
          </p>

          {dashboardData?.dateRange && (
            <div className="mt-2">
              <span className="inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-0.5 px-2 py-1 text-[11px] sm:text-xs font-semibold bg-blue-50 text-blue-700 rounded border border-blue-200">
                <span>EC Range:</span>

                <span>
                  {formatToEthiopian(
                    dashboardData.dateRange.start
                  )}
                </span>

                <span>to</span>

                <span>
                  {formatToEthiopian(
                    dashboardData.dateRange.end
                  )}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Export */}
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <button
            disabled={exporting}
            onClick={() => handleExport('excel')}
            className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? 'Exporting...' : 'Export All Excel'}
          </button>

          {/* PDF can be enabled later */}
          {/*
          <button
            disabled={exporting}
            onClick={() => handleExport('pdf')}
            className="w-full sm:w-auto px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Export All PDF
          </button>
          */}
        </div>
      </div>

      {/* Filters */}
      <ReportFilters
        filters={filters}
        onFilterChange={setFilters}
        isSuperManager={true}
      />

      {/* Loading */}
      {loading ? (
        <div className="bg-white border rounded-lg p-8 sm:p-12 text-center text-sm text-gray-500">
          Loading global system performance data...
        </div>
      ) : (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {/* Services */}
            <div className="p-4 bg-white border rounded-lg shadow-sm min-w-0">
              <p className="text-xs font-medium text-gray-500">
                Total Services Served (System-wide)
              </p>

              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 break-words">
                {dashboardData?.summary?.totalServicesServed?.toLocaleString() ||
                  0}
              </h3>
            </div>

            {/* Revenue */}
            <div className="p-4 bg-white border rounded-lg shadow-sm min-w-0">
              <p className="text-xs font-medium text-gray-500">
                Total Revenue Collected (ETB)
              </p>

              <h3 className="text-xl sm:text-2xl font-bold text-blue-600 mt-1 break-words">
                ETB{' '}
                {dashboardData?.summary?.totalMoneyReceived
                  ? Number(
                      dashboardData.summary.totalMoneyReceived
                    ).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })
                  : '0.00'}
              </h3>
            </div>

            {/* Centers */}
            <div className="p-4 bg-white border rounded-lg shadow-sm min-w-0">
              <p className="text-xs font-medium text-gray-500">
                Active Reporting Centers
              </p>

              <h3 className="text-xl sm:text-2xl font-bold text-emerald-600 mt-1">
                {dashboardData?.summary?.activeCentersCount ||
                  0}{' '}
                / 11
              </h3>
            </div>
          </div>

          {/* Center Ranking */}
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="p-4">
              <h2 className="text-sm sm:text-base font-bold text-gray-900">
                Cross-Center Performance & Rankings
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-[850px] w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-[11px] sm:text-xs font-semibold text-gray-700 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 text-center w-16">
                      Rank
                    </th>

                    <th className="px-4 py-2.5">
                      Center Name
                    </th>

                    <th className="px-4 py-2.5">
                      Code
                    </th>

                    <th className="px-4 py-2.5">
                      Reports Submitted
                    </th>

                    <th className="px-4 py-2.5">
                      Services Rendered
                    </th>

                    <th className="px-4 py-2.5">
                      Total Revenue (ETB)
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {centersComparison.map((center, index) => (
                    <tr
                      key={center.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 text-center font-bold text-gray-500">
                        #{index + 1}
                      </td>

                      <td className="px-4 py-3 font-medium">
                        <button
                          onClick={() =>
                            navigate(
                              `/super-manager/centers/${center.id}`
                            )
                          }
                          className="text-blue-600 hover:underline text-left font-semibold break-words"
                        >
                          {center.name}
                        </button>
                      </td>

                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                        {center.code}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {center.totalReportsSubmitted?.toLocaleString() ||
                          0}
                      </td>

                      <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">
                        {center.totalServicesServed?.toLocaleString() ||
                          0}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {center.totalMoneyReceived
                          ? Number(
                              center.totalMoneyReceived
                            ).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })
                          : '0.00'}
                      </td>
                    </tr>
                  ))}

                  {centersComparison.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-4 py-8 text-center text-sm text-gray-400"
                      >
                        No activity recorded across centers
                        for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
            {/* Center Volume */}
            <div className="p-3 sm:p-4 bg-white border rounded-lg shadow-sm min-w-0">
              <h3 className="text-sm font-bold text-gray-900 mb-4">
                Services Rendered by Center
              </h3>

              <div className="h-72 sm:h-80">
                {centersComparison.length > 0 ? (
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={centersComparison}
                      margin={{
                        top: 10,
                        right: 10,
                        left: 0,
                        bottom: 25,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis
                        dataKey="code"
                        tick={{ fontSize: 10 }}
                        interval={0}
                        angle={-25}
                        textAnchor="end"
                        height={50}
                      />

                      <YAxis
                        tick={{ fontSize: 10 }}
                        width={45}
                      />

                      <Tooltip />

                      <Bar
                        dataKey="totalServicesServed"
                        fill="#2563eb"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-gray-400">
                    No center activity recorded for this
                    period.
                  </div>
                )}
              </div>
            </div>

            {/* Global Organizations */}
            <div className="p-3 sm:p-4 bg-white border rounded-lg shadow-sm min-w-0">
              <h3 className="text-sm font-bold text-gray-900 mb-4">
                Top Global Organizations Performance
              </h3>

              <div className="h-72 sm:h-80">
                {globalOrganizations.length > 0 ? (
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <PieChart>
                      <Pie
                        data={globalOrganizations}
                        dataKey="totalServices"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        outerRadius="65%"
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(
                            0
                          )}%`
                        }
                        labelLine
                      >
                        {globalOrganizations.map(
                          (entry, index) => (
                            <Cell
                              key={`cell-${entry.id || index}`}
                              fill={
                                CHART_COLORS[
                                  index %
                                    CHART_COLORS.length
                                ]
                              }
                            />
                          )
                        )}
                      </Pie>

                      <Tooltip
                        formatter={(value) => [
                          Number(value).toLocaleString(),
                          'Services',
                        ]}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: '11px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-gray-400">
                    No global organization activity recorded
                    for this period.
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