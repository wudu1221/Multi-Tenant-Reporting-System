import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { managerService } from "../../services/managerService";
import ReportFilters from "../../components/common/ReportFilters";
import { formatToEthiopian } from "../../utils/ethiopianDate.util";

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
} from "recharts";

export default function ManagerDashboardPage() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [filters, setFilters] = useState({
    period: "daily",
    startDate: "",
    endDate: "",
  });
  const [complianceData, setComplianceData] = useState(null);
  const [complianceLoading, setComplianceLoading] = useState(true);
  const [complianceError, setComplianceError] = useState("");
  useEffect(() => {
    if (
      filters.period === "custom" &&
      (!filters.startDate || !filters.endDate)
    ) {
      return;
    }

    fetchDashboard();
  }, [filters]);
  useEffect(() => {
    fetchDailyCompliance();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const res = await managerService.getDashboard(filters);
      const data = res?.data ? res.data : res;

      setDashboardData(data);
    } catch (err) {
      console.error("Failed to load manager dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const summary = dashboardData?.summary || {};

  const organizationData = dashboardData?.topOrganizations || [];
  const serviceData = dashboardData?.topServices || [];

  const complianceSummary = complianceData?.summary || {};
  const complianceStaff = complianceData?.staff || [];

  // Prevent exporting when the selected period has no visible report activity.
  // A backend report count is preferable for detecting submitted zero-value reports.
  const hasReportData =
    organizationData.length > 0 ||
    Number(summary.totalServicesServed || 0) > 0 ||
    Number(summary.totalMoneyReceived || 0) > 0;

  const handleExport = async (type) => {
    if (loading) return;

    if (!hasReportData) {
      alert(
        "There are no submitted reports to export for the selected period.",
      );
      return;
    }

    try {
      setExporting(true);

      const blob =
        type === "excel"
          ? await managerService.exportExcel(filters)
          : await managerService.exportPdf(filters);

      // Avoid downloading an empty response.
      if (!blob || blob.size === 0) {
        alert("No report data is available to export for this period.");
        return;
      }

      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement("a");
      link.href = url;

      link.setAttribute(
        "download",
        `center-report-${filters.period}.${type === "excel" ? "xlsx" : "pdf"}`,
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export report:", err);
      alert("Failed to generate export file.");
    } finally {
      setExporting(false);
    }
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const pieColors = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed"];

  const cardClass =
    "min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900";

  const headingClass = "font-bold text-slate-900 dark:text-white";

  const secondaryTextClass = "text-slate-500 dark:text-slate-400";

  const chartEmptyClass =
    "flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400";
  const fetchDailyCompliance = async () => {
    try {
      setComplianceLoading(true);
      setComplianceError("");

      const res = await managerService.getDailyReportingCompliance();

      setComplianceData(res?.data ? res.data : res);
    } catch (err) {
      console.error("Failed to load reporting compliance:", err);
      setComplianceError(
        "Could not load reporting compliance. Please try again.",
      );
    } finally {
      setComplianceLoading(false);
    }
  };


return (
  <div className="mx-auto space-y-4 p-3 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:space-y-6 sm:p-4 lg:p-6">

    {/* Sticky Dashboard Header and Filters */}
    <div className="sticky top-0 z-40 -mx-3 -mt-3 mb-4 border-b border-slate-200 bg-white px-3 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-950 sm:-mx-4 sm:-mt-4 sm:px-4 lg:-mx-6 lg:-mt-6 lg:px-6">

  {/* Dashboard Header */}
  <div className="flex flex-col gap-3 py-3 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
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

    {/* Export Excel */}
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      <button
        type="button"
        disabled={exporting || loading || !hasReportData}
        onClick={() => handleExport("excel")}
        title={
          !hasReportData
            ? "No report activity is available for this period"
            : "Export report to Excel"
        }
        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
      >
        {exporting
          ? "Exporting..."
          : !hasReportData && !loading
            ? "No Data to Export"
            : "Export Excel"}
      </button>
    </div>
  </div>

  {/* Date Filters — remain sticky with the header */}
  <div className="border-t border-slate-200 py-2 dark:border-slate-800 sm:py-3">
    <ReportFilters filters={filters} onFilterChange={setFilters} />

</div>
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
                Active Staff Members
              </p>

              <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {Number(summary.activeStaffCount || 0).toLocaleString()}
              </h3>
            </div>
          </div>

          {/* Daily Reporting Compliance */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  Today's Reporting Compliance
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Today's report submission status for active staff.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchDailyCompliance}
                disabled={complianceLoading}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {complianceLoading ? "Refreshing..." : "Refresh Status"}
              </button>
            </div>

            <div className="p-4">
              {complianceLoading ? (
                <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading reporting compliance...
                </div>
              ) : complianceError ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {complianceError}
                  </p>
                  <button
                    type="button"
                    onClick={fetchDailyCompliance}
                    className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Expected Staff
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                        {Number(
                          complianceSummary.expectedCount || 0,
                        ).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg border border-emerald-200 p-3 dark:border-emerald-900">
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        Submitted
                      </p>
                      <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                        {Number(
                          complianceSummary.submittedCount || 0,
                        ).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg border border-red-200 p-3 dark:border-red-900">
                      <p className="text-xs text-red-700 dark:text-red-400">
                        No Report
                      </p>
                      <p className="mt-1 text-2xl font-bold text-red-700 dark:text-red-400">
                        {Number(
                          complianceSummary.missingCount || 0,
                        ).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg border border-blue-200 p-3 dark:border-blue-900">
                      <p className="text-xs text-blue-700 dark:text-blue-400">
                        Submission Rate
                      </p>
                      <p className="mt-1 text-2xl font-bold text-blue-700 dark:text-blue-400">
                        {Number(complianceSummary.submissionRate || 0)}%
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <tr>
                          <th className="px-4 py-3">Staff Member</th>
                          <th className="px-4 py-3">Organization</th>
                          <th className="px-4 py-3">Submission Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {complianceStaff.map((member) => (
                          <tr
                            key={member.staffId}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                          >
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-900 dark:text-white">
                                {member.fullName}
                              </p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {member.email}
                              </p>
                            </td>

                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                              {member.organizationName}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  member.status === "SUBMITTED"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                }`}
                              >
                                {member.status === "SUBMITTED"
                                  ? "Submitted"
                                  : "No report"}
                              </span>
                            </td>
                          </tr>
                        ))}

                        {complianceStaff.length === 0 && (
                          <tr>
                            <td
                              colSpan={3}
                              className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                            >
                              No active assigned staff members found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    “No report” means no matching report was found. It does not
                    necessarily mean the staff member was absent.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Top Performing Organizations */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 p-4 dark:border-slate-800">
              <h2 className={`text-sm sm:text-base ${headingClass}`}>
                Organizations Ranked by Services Served
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Ranked by service volume, with total revenue shown for the
                selected period.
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
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                        axisLine={{ stroke: "#64748b" }}
                        tickLine={{ stroke: "#64748b" }}
                      />

                      <YAxis
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                        width={45}
                        axisLine={{ stroke: "#64748b" }}
                        tickLine={{ stroke: "#64748b" }}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "8px",
                          color: "#f8fafc",
                        }}
                        labelStyle={{ color: "#f8fafc" }}
                        formatter={(value) => [
                          Number(value).toLocaleString(),
                          "Services",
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
                Share of Services by Organization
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
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "8px",
                          color: "#f8fafc",
                        }}
                        labelStyle={{ color: "#f8fafc" }}
                        formatter={(value) => [
                          Number(value).toLocaleString(),
                          "Services",
                        ]}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: "11px",
                          color: "#94a3b8",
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

            {/* Top 5 Services Chart */}
            <div className={`${cardClass} p-3 sm:p-4`}>
              <h3 className={`mb-4 text-sm ${headingClass}`}>
                Top 5 Services by Volume
              </h3>

              <p className={`mb-3 text-xs ${secondaryTextClass}`}>
                Individual services ranked by the number of times they were
                served.
              </p>

              <div className="h-72 sm:h-80">
                {serviceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={serviceData}
                      margin={{
                        top: 10,
                        right: 10,
                        left: 0,
                        bottom: 35,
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
                        height={65}
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                        axisLine={{ stroke: "#64748b" }}
                        tickLine={{ stroke: "#64748b" }}
                      />

                      <YAxis
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                        width={45}
                        axisLine={{ stroke: "#64748b" }}
                        tickLine={{ stroke: "#64748b" }}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "8px",
                          color: "#f8fafc",
                        }}
                        labelStyle={{ color: "#f8fafc" }}
                        formatter={(value) => [
                          Number(value).toLocaleString(),
                          "Services Served",
                        ]}
                      />

                      <Bar
                        dataKey="totalServices"
                        name="Services Served"
                        fill="#059669"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className={chartEmptyClass}>
                    No individual service activity recorded for this period.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
      </div>
  );
}
