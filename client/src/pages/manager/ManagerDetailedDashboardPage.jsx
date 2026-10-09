
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import ReportFilters from '../../components/common/ReportFilters';

export default function ManagerDetailedDashboardPage({
  initialTab = 'organizations',
}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedOrgId = searchParams.get('orgId');

  const [orgData, setOrgData] = useState([]);
  const [staffData, setStaffData] = useState([]);
  const [serviceData, setServiceData] = useState([]);
  const [loading, setLoading] = useState(true);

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

    fetchDetailedData();
  }, [filters, initialTab, selectedOrgId]);

  const fetchDetailedData = async () => {
    try {
      setLoading(true);

      if (initialTab === 'services') {
        const response =
          await managerService.getOrganizationPerformance(filters);

        const payload = response?.data ? response.data : response;
        const orgList = Array.isArray(payload)
          ? payload
          : payload?.organizations || [];

        const flatServices = [];

        orgList.forEach((org) => {
          if (Array.isArray(org.services)) {
            org.services.forEach((svc) => {
              flatServices.push({
                id: svc.id,
                name: svc.name,
                code: svc.code,
                organizationName: org.name,
                totalServicesServed: svc.totalServicesServed || 0,
                totalMoneyReceived: svc.totalMoneyReceived || 0,
              });
            });
          }
        });

        flatServices.sort(
          (a, b) => b.totalServicesServed - a.totalServicesServed
        );

        setServiceData(flatServices);
      } else if (initialTab === 'staff') {
        const response =
          await managerService.getStaffPerformance(filters);

        const payload = response?.data ? response.data : response;
        const rawStaff = Array.isArray(payload)
          ? payload
          : payload?.staff || [];

        const sortedStaff = [...rawStaff].sort(
          (a, b) =>
            (b.totalServicesServed || 0) -
            (a.totalServicesServed || 0)
        );

        setStaffData(sortedStaff);
      } else {
        const response =
          await managerService.getOrganizationPerformance(filters);

        const payload = response?.data ? response.data : response;
        const allOrgs = Array.isArray(payload)
          ? payload
          : payload?.organizations || [];

        if (selectedOrgId) {
          const matched = allOrgs.filter(
            (org) => org.id === selectedOrgId
          );

          setOrgData(matched.length > 0 ? matched : allOrgs);
        } else {
          setOrgData(allOrgs);
        }
      }
    } catch (err) {
      console.error('Failed to load performance metrics:', err);
      setOrgData([]);
      setStaffData([]);
      setServiceData([]);
    } finally {
      setLoading(false);
    }
  };

  const getHeaderInfo = () => {
    switch (initialTab) {
      case 'services':
        return {
          title: 'Service Breakdown',
          description:
            'Individual services ranked by total volume served across all organizations.',
        };

      case 'staff':
        return {
          title: 'Staff Performance',
          description:
            'Performance overview and report submission tracking ranked by volume served.',
        };

      case 'organizations':
      default:
        return {
          title: 'Organization Breakdown',
          description:
            'Explore organization service items, service volumes, and financial collections.',
        };
    }
  };

  const { title, description } = getHeaderInfo();

  const cardClass =
    'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900';

  const headingClass =
    'font-semibold text-slate-900 dark:text-white';

  const tableHeaderClass =
    'border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

  const tableCellClass =
    'px-4 py-3 text-slate-700 dark:text-slate-300 sm:px-6 sm:py-4';

  const tableRowClass =
    'transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70';

  const emptyCellClass =
    'px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400 sm:px-6';

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="space-y-4 p-3 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:space-y-6 sm:p-4 lg:p-6">

      {/* Dynamic Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            {title}
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>

        {initialTab === 'organizations' && selectedOrgId && (
          <button
            type="button"
            onClick={() => navigate('/manager/organizations')}
            className="self-start rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:self-auto"
          >
            Show All Organizations
          </button>
        )}
      </div>

      {/* Shared Filters */}
      <ReportFilters
        filters={filters}
        onFilterChange={setFilters}
      />

      {/* Content Area */}
      {loading ? (
        <div className={`${cardClass} p-8 text-center text-sm text-slate-500 dark:text-slate-400 sm:p-12`}>
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400" />
          Loading metrics...
        </div>
      ) : initialTab === 'services' ? (

        /* INDIVIDUAL SERVICE BREAKDOWN */
        <div className={cardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className={tableHeaderClass}>
                <tr>
                  <th className="px-4 py-3 sm:px-6">Rank</th>
                  <th className="px-4 py-3 sm:px-6">Service Name</th>
                  <th className="px-4 py-3 sm:px-6">Organization</th>
                  <th className="px-4 py-3 sm:px-6">Services Served</th>
                  <th className="px-4 py-3 sm:px-6">Total Money (ETB)</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {serviceData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className={emptyCellClass}>
                      No service records found for this period.
                    </td>
                  </tr>
                ) : (
                  serviceData.map((svc, index) => (
                    <tr
                      key={svc.id || index}
                      className={tableRowClass}
                    >
                      <td className={`${tableCellClass} font-bold text-slate-400 dark:text-slate-500`}>
                        #{index + 1}
                      </td>

                      <td className={`${tableCellClass} font-medium text-slate-900 dark:text-white`}>
                        {svc.name}
                      </td>

                      <td className={`${tableCellClass} text-slate-500 dark:text-slate-400`}>
                        {svc.organizationName || 'N/A'}
                      </td>

                      <td className={`${tableCellClass} font-bold text-blue-600 dark:text-blue-400`}>
                        {Number(svc.totalServicesServed || 0).toLocaleString()}
                      </td>

                      <td className={tableCellClass}>
                        {formatMoney(svc.totalMoneyReceived)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      ) : initialTab === 'staff' ? (

        /* STAFF PERFORMANCE */
        <div className={cardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className={tableHeaderClass}>
                <tr>
                  <th className="px-4 py-3 sm:px-6">Rank</th>
                  <th className="px-4 py-3 sm:px-6">Staff Name</th>
                  <th className="px-4 py-3 sm:px-6">Assigned Organization</th>
                  <th className="px-4 py-3 sm:px-6">Reports Submitted</th>
                  <th className="px-4 py-3 sm:px-6">Services Rendered</th>
                  <th className="px-4 py-3 sm:px-6">Money Received (ETB)</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {staffData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={emptyCellClass}>
                      No staff records found for this period.
                    </td>
                  </tr>
                ) : (
                  staffData.map((staff, index) => (
                    <tr
                      key={staff.id || index}
                      className={tableRowClass}
                    >
                      <td className={`${tableCellClass} font-bold text-slate-400 dark:text-slate-500`}>
                        #{index + 1}
                      </td>

                      <td className={`${tableCellClass} font-medium text-slate-900 dark:text-white`}>
                        {staff.fullName || 'Unknown'}
                      </td>

                      <td className={`${tableCellClass} text-slate-500 dark:text-slate-400`}>
                        {staff.organization || 'Unassigned'}
                      </td>

                      <td className={tableCellClass}>
                        {Number(staff.totalReportsSubmitted || 0).toLocaleString()}
                      </td>

                      <td className={`${tableCellClass} font-bold text-blue-600 dark:text-blue-400`}>
                        {Number(staff.totalServicesServed || 0).toLocaleString()}
                      </td>

                      <td className={tableCellClass}>
                        {formatMoney(staff.totalMoneyReceived)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      ) : (

        /* ORGANIZATION DRILL-DOWN */
        <div className="space-y-4">
          {orgData.length === 0 ? (
            <div className={`${cardClass} p-8 text-center text-sm text-slate-500 dark:text-slate-400`}>
              No organization records found for this period.
            </div>
          ) : (
            orgData.map((org) => {
              const totalServed =
                org.totalServicesServed ??
                org.services?.reduce(
                  (acc, service) =>
                    acc + (service.totalServicesServed || 0),
                  0
                ) ??
                0;

              return (
                <div key={org.id} className={cardClass}>
                  <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/70 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <h3 className={`break-words ${headingClass}`}>
                      {org.name}
                    </h3>

                    <span className="inline-flex w-fit items-center rounded-full border border-blue-200 bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300">
                      Total Served: {Number(totalServed).toLocaleString()}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] text-left text-sm">
                      <thead className="bg-slate-100 text-xs uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <tr>
                          <th className="px-4 py-3">Service Name</th>
                          <th className="px-4 py-3">Number of Services</th>
                          <th className="px-4 py-3">Money Received (ETB)</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {org.services?.length > 0 ? (
                          org.services.map((svc) => (
                            <tr
                              key={svc.id}
                              className={tableRowClass}
                            >
                              <td className={`${tableCellClass} font-medium text-slate-900 dark:text-white`}>
                                {svc.name}
                              </td>

                              <td className={tableCellClass}>
                                {Number(svc.totalServicesServed || 0).toLocaleString()}
                              </td>

                              <td className={tableCellClass}>
                                {formatMoney(svc.totalMoneyReceived)}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={3} className={emptyCellClass}>
                              No service records found for this organization.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
