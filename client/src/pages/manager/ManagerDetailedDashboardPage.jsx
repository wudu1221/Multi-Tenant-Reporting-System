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
    fetchDetailedData();
  }, [filters, initialTab, selectedOrgId]);

  const fetchDetailedData = async () => {
    try {
      setLoading(true);

      if (initialTab === 'services') {
        // Fetch organization performance data and extract nested individual services
        const response = await managerService.getOrganizationPerformance(filters);
        const payload = response?.data ? response.data : response;
        const orgList = Array.isArray(payload) ? payload : payload?.organizations || [];

        // Flatten all nested services into a single flat array of individual services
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

        // Sort individual services descending by totalServicesServed
        flatServices.sort((a, b) => b.totalServicesServed - a.totalServicesServed);
        setServiceData(flatServices);

      } else if (initialTab === 'staff') {
        const response = await managerService.getStaffPerformance(filters);
        const payload = response?.data ? response.data : response;
        const rawStaff = Array.isArray(payload)
          ? payload
          : payload?.staff || [];

        // Sort staff members descending by volume served
        const sortedStaff = [...rawStaff].sort(
          (a, b) => (b.totalServicesServed || 0) - (a.totalServicesServed || 0)
        );
        setStaffData(sortedStaff);

      } else {
        // Default: Organization Breakdown
        const response = await managerService.getOrganizationPerformance(filters);
        const payload = response?.data ? response.data : response;
        const allOrgs = Array.isArray(payload)
          ? payload
          : payload?.organizations || [];

        if (selectedOrgId) {
          const matched = allOrgs.filter((org) => org.id === selectedOrgId);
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
            'Individual services ranked descending by total volume served across all organizations.',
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
            'Drill down into organization service items, volume rendered, and financial collections.',
        };
    }
  };

  const { title, description } = getHeaderInfo();

  return (
    <div className="p-6 space-y-6">
      {/* Dynamic Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-sm text-gray-500">{description}</p>
        </div>

        {initialTab === 'organizations' && selectedOrgId && (
          <button
            onClick={() => navigate('/manager/organizations')}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3 py-1.5 rounded transition-colors"
          >
            Show All Organizations
          </button>
        )}
      </div>

      {/* Shared Filters */}
      <ReportFilters filters={filters} onFilterChange={setFilters} />

      {/* Content Area */}
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading metrics...</div>
      ) : initialTab === 'services' ? (
        /* INDIVIDUAL SERVICE BREAKDOWN TABLE - Ranked by Services Served */
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b text-xs text-gray-700 uppercase">
              <tr>
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Service Name</th>
                <th className="px-6 py-3">Organization</th>
                <th className="px-6 py-3">Services Served</th>
                <th className="px-6 py-3">Total Money (ETB)</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {serviceData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-400">
                    No service records found for this period.
                  </td>
                </tr>
              ) : (
                serviceData.map((svc, index) => (
                  <tr key={svc.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-gray-400">
                      #{index + 1}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {svc.name}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {svc.organizationName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 font-bold text-blue-600">
                      {svc.totalServicesServed?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4">
                      {svc.totalMoneyReceived
                        ? Number(svc.totalMoneyReceived).toLocaleString(
                            undefined,
                            { minimumFractionDigits: 2 }
                          )
                        : '0.00'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : initialTab === 'staff' ? (
        /* STAFF PERFORMANCE TABLE */
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b text-xs text-gray-700 uppercase">
              <tr>
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Staff Name</th>
                <th className="px-6 py-3">Assigned Organization</th>
                <th className="px-6 py-3">Reports Submitted</th>
                <th className="px-6 py-3">Services Rendered</th>
                <th className="px-6 py-3">Money Received (ETB)</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {staffData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-400">
                    No staff records found for this period.
                  </td>
                </tr>
              ) : (
                staffData.map((staff, index) => (
                  <tr key={staff.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-gray-400">
                      #{index + 1}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {staff.fullName || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {staff.organization || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4">
                      {staff.totalReportsSubmitted || 0}
                    </td>
                    <td className="px-6 py-4 font-bold text-blue-600">
                      {staff.totalServicesServed?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4">
                      {staff.totalMoneyReceived
                        ? Number(staff.totalMoneyReceived).toLocaleString(
                            undefined,
                            { minimumFractionDigits: 2 }
                          )
                        : '0.00'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* ORGANIZATION DRILL-DOWN VIEW */
        <div className="space-y-4">
          {orgData.map((org) => (
            <div
              key={org.id}
              className="bg-white border rounded-lg shadow-sm overflow-hidden"
            >
              <div className="bg-gray-50 px-4 py-3 border-b flex justify-between items-center">
                <h3 className="font-bold text-gray-900">{org.name}</h3>

                <span className="text-xs bg-blue-100 text-blue-800 font-medium px-2.5 py-0.5 rounded-full">
                  Total Served:{' '}
                  {org.totalServicesServed
                    ? org.totalServicesServed.toLocaleString()
                    : org.services
                        ?.reduce(
                          (acc, s) => acc + (s.totalServicesServed || 0),
                          0
                        )
                        ?.toLocaleString()}
                </span>
              </div>

              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                  <tr>
                    <th className="px-4 py-2">Service Name</th>
                    <th className="px-4 py-2">Number of Services</th>
                    <th className="px-4 py-2">Money Received (ETB)</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {org.services?.map((svc) => (
                    <tr key={svc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-900">
                        {svc.name}
                      </td>

                      <td className="px-4 py-2.5">
                        {svc.totalServicesServed?.toLocaleString() || 0}
                      </td>

                      <td className="px-4 py-2.5">
                        {svc.totalMoneyReceived
                          ? Number(svc.totalMoneyReceived).toLocaleString(
                              undefined,
                              { minimumFractionDigits: 2 }
                            )
                          : '0.00'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}