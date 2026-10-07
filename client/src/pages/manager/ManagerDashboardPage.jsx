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
  LineChart,
  Line,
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
    if (filters.period === 'custom' && (!filters.startDate || !filters.endDate)) {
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

  const handleExport = async (type) => {
    try {
      setExporting(true);
      const blob =
        type === 'excel'
          ? await managerService.exportExcel(filters)
          : await managerService.exportPdf(filters);

      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `center-report-${filters.period}.${type === 'excel' ? 'xlsx' : 'pdf'}`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to generate export file.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Center Dashboard</h1>
          <p className="text-sm text-gray-500">
            Overview of service performance and activity in your center.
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
            Export Excel
          </button>
          {/* <button
            disabled={exporting}
            onClick={() => handleExport('pdf')}
            className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-medium transition-colors disabled:opacity-50"
          >
            Export PDF
          </button> */}
        </div>
      </div>

      {/* Filter Bar */}
      <ReportFilters filters={filters} onFilterChange={setFilters} />

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading performance data...</div>
      ) : (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-xs font-medium text-gray-500">Total Services Served</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">
                {dashboardData?.summary?.totalServicesServed?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-xs font-medium text-gray-500">Total Money Received</p>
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
              <p className="text-xs font-medium text-gray-500">Active Organizations</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">
                {dashboardData?.summary?.activeOrganizationsCount || 0}
              </h3>
            </div>
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-xs font-medium text-gray-500">Reporting Staff Members</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">
                {dashboardData?.summary?.activeStaffCount || 0}
              </h3>
            </div>
          </div>

          {/* Visual Charts Row (Spec Requirement: Mandatory Visualizations) */}
          

          {/* Summary Table with Navigation Links */}
          <div className="bg-white rounded-lg border shadow-sm p-4">
            <h2 className="text-base font-bold text-gray-900 mb-4">
              Top Performing Organizations
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-xs font-semibold text-gray-700 uppercase">
                  <tr>
                    <th className="px-4 py-2">Organization</th>
                    <th className="px-4 py-2">Services Rendered</th>
                    <th className="px-4 py-2">Total Revenue (ETB)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {dashboardData?.topOrganizations?.map((org, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">
                        <button
                          onClick={() => navigate(`/manager/detailed?orgId=${org.id}`)}
                          className="text-blue-600 hover:underline text-left font-semibold"
                        >
                          {org.name}
                        </button>
                      </td>
                      <td className="px-4 py-3">{org.totalServices?.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        {org.totalMoney
                          ? Number(org.totalMoney).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })
                          : '0.00'}
                      </td>
                    </tr>
                  ))}
                  {(!dashboardData?.topOrganizations ||
                    dashboardData.topOrganizations.length === 0) && (
                    <tr>
                      <td colSpan="3" className="px-4 py-6 text-center text-gray-400">
                        No activity recorded for this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Services by Organization Chart */}
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4">
                Services Rendered by Organization
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardData?.topOrganizations || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="totalServices" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Reporting Trend Chart */}
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Reporting Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dashboardData?.trends || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="totalServices" stroke="#059669" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}