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
} from 'recharts';

const CHART_COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#8b5cf6', '#06b6d4'];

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
    centerId: '', // Optional filter for a specific center
  });

  useEffect(() => {
    if (filters.period === 'custom' && (!filters.startDate || !filters.endDate)) {
      return;
    }
    fetchGlobalDashboard();
  }, [filters]);

  const fetchGlobalDashboard = async () => {
    try {
      setLoading(true);
      // Fetch both Global Summary and Center Comparisons in parallel
      const [summaryRes, compareRes] = await Promise.all([
        superManagerService.getGlobalSummary(filters),
        superManagerService.compareCenters(filters),
      ]);

      const summaryData = summaryRes?.data ? summaryRes.data : summaryRes;
      const centersData = compareRes?.data ? compareRes.data : compareRes;

      setDashboardData(summaryData);
      setCentersComparison(Array.isArray(centersData) ? centersData : []);
    } catch (err) {
      console.error('Failed to load super manager dashboard:', err);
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

      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `all-centers-report-${filters.period}.${type === 'excel' ? 'xlsx' : 'pdf'}`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to generate all-center export file.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Super Manager Dashboard</h1>
          <p className="text-sm text-gray-500">
            System-wide overview and cross-center performance across all 11 centers.
          </p>
          {dashboardData?.dateRange && (
            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700 rounded border border-blue-200">
              EC Range: {formatToEthiopian(dashboardData.dateRange.start)} to{' '}
              {formatToEthiopian(dashboardData.dateRange.end)}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <button
            disabled={exporting}
            onClick={() => handleExport('excel')}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-medium transition-colors disabled:opacity-50"
          >
            Export All Excel
          </button>
          {/* <button
            disabled={exporting}
            onClick={() => handleExport('pdf')}
            className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-medium transition-colors disabled:opacity-50"
          >
            Export All PDF
          </button> */}
        </div>
      </div>

      {/* Filter Bar (Includes center selection for Super Manager) */}
      <ReportFilters filters={filters} onFilterChange={setFilters} isSuperManager={true} />

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading global system performance data...</div>
      ) : (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-xs font-medium text-gray-500">Total Services Served (System-wide)</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">
                {dashboardData?.summary?.totalServicesServed?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-xs font-medium text-gray-500">Total Revenue Collected (ETB)</p>
              <h3 className="text-2xl font-bold text-blue-600 mt-1">
                ETB{' '}
                {dashboardData?.summary?.totalMoneyReceived
                  ? Number(dashboardData.summary.totalMoneyReceived).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })
                  : '0.00'}
              </h3>
            </div>
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-xs font-medium text-gray-500">Active Reporting Centers</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">
                {dashboardData?.summary?.activeCentersCount || 0} / 11
              </h3>
            </div>
          </div>

          {/* Ranking Table: All 11 Centers Performance */}
          <div className="bg-white rounded-lg border shadow-sm p-4">
            <h2 className="text-base font-bold text-gray-900 mb-4">
              Cross-Center Performance & Rankings
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-xs font-semibold text-gray-700 uppercase">
                  <tr>
                    <th className="px-4 py-2 text-center w-16">Rank</th>
                    <th className="px-4 py-2">Center Name</th>
                    <th className="px-4 py-2">Code</th>
                    <th className="px-4 py-2">Reports Submitted</th>
                    <th className="px-4 py-2">Services Rendered</th>
                    <th className="px-4 py-2">Total Revenue (ETB)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {centersComparison.map((center, index) => (
                    <tr key={center.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-center font-bold text-gray-500">
                        #{index + 1}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        <button
                          onClick={() => navigate(`/super-manager/centers/${center.id}`)}
                          className="text-blue-600 hover:underline text-left font-semibold"
                        >
                          {center.name}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{center.code}</td>
                      <td className="px-4 py-3">{center.totalReportsSubmitted?.toLocaleString()}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        {center.totalServicesServed?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        {center.totalMoneyReceived
                          ? Number(center.totalMoneyReceived).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })
                          : '0.00'}
                      </td>
                    </tr>
                  ))}
                  {centersComparison.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-4 py-6 text-center text-gray-400">
                        No activity recorded across centers for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Center Volume Comparison Chart */}
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4">
                Services Rendered by Center
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={centersComparison}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="code" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="totalServicesServed" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Global Organization Distribution */}
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4">
                Top Global Organizations Performance
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData?.topGlobalOrganizations || []}
                      dataKey="totalServices"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={(entry) => entry.name}
                    >
                      {(dashboardData?.topGlobalOrganizations || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}