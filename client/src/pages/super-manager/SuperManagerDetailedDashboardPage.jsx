import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { superManagerService } from '../../services/superManagerService';
import ReportFilters from '../../components/common/ReportFilters';

export default function SuperManagerDetailedDashboardPage({
  initialTab = 'global-organizations',
}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedGlobalOrgId = searchParams.get('globalOrgId');

  const [globalOrgData, setGlobalOrgData] = useState([]);
  const [centerComparisonData, setCenterComparisonData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    period: 'daily',
    startDate: '',
    endDate: '',
    centerId: '', // Cross-center filter capability
  });

  useEffect(() => {
    fetchGlobalDetailedData();
  }, [filters, initialTab, selectedGlobalOrgId]);

  const fetchGlobalDetailedData = async () => {
    try {
      setLoading(true);

      if (initialTab === 'centers') {
        // Cross-Center Ranking Performance
        const response = await superManagerService.compareCenters(filters);
        const payload = response?.data ? response.data : response;
        const centersList = Array.isArray(payload) ? payload : [];
        
        // Sort centers descending by volume served
        centersList.sort((a, b) => (b.totalServicesServed || 0) - (a.totalServicesServed || 0));
        setCenterComparisonData(centersList);

      } else {
        // Default: Global Organizations Breakdown across Centers
        const response = await superManagerService.compareGlobalOrganizations(filters);
        const payload = response?.data ? response.data : response;
        const allGlobalOrgs = Array.isArray(payload) ? payload : [];

        if (selectedGlobalOrgId) {
          const matched = allGlobalOrgs.filter((org) => org.id === selectedGlobalOrgId);
          setGlobalOrgData(matched.length > 0 ? matched : allGlobalOrgs);
        } else {
          setGlobalOrgData(allGlobalOrgs);
        }
      }
    } catch (err) {
      console.error('Failed to load global detailed performance metrics:', err);
      setGlobalOrgData([]);
      setCenterComparisonData([]);
    } finally {
      setLoading(false);
    }
  };

  const getHeaderInfo = () => {
    switch (initialTab) {
      case 'centers':
        return {
          title: 'Cross-Center Performance Ranking',
          description:
            'All 11 centers ranked descending by total service volume rendered and financial collections.',
        };

      case 'global-organizations':
      default:
        return {
          title: 'Global Organizations Breakdown',
          description:
            'System-wide breakdown of global organizations and their distribution across all service centers.',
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

        {initialTab === 'global-organizations' && selectedGlobalOrgId && (
          <button
            onClick={() => navigate('/super-manager/global-organizations')}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3 py-1.5 rounded transition-colors"
          >
            Show All Global Organizations
          </button>
        )}
      </div>

      {/* Shared Filters with Super Manager Center Selector */}
      <ReportFilters filters={filters} onFilterChange={setFilters} isSuperManager={true} />

      {/* Content Area */}
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading global system metrics...</div>
      ) : initialTab === 'centers' ? (
        /* CENTER RANKING COMPARISON TABLE */
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b text-xs text-gray-700 uppercase">
              <tr>
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Center Name</th>
                <th className="px-6 py-3">Center Code</th>
                <th className="px-6 py-3">Reports Submitted</th>
                <th className="px-6 py-3">Services Rendered</th>
                <th className="px-6 py-3">Total Money (ETB)</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {centerComparisonData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-400">
                    No center activity records found for this period.
                  </td>
                </tr>
              ) : (
                centerComparisonData.map((center, index) => (
                  <tr key={center.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-gray-400">
                      #{index + 1}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      <button
                        onClick={() => navigate(`/super-manager/centers/${center.id}`)}
                        className="text-blue-600 hover:underline text-left font-semibold"
                      >
                        {center.name}
                      </button>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">
                      {center.code || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {center.totalReportsSubmitted || 0}
                    </td>
                    <td className="px-6 py-4 font-bold text-blue-600">
                      {center.totalServicesServed?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4">
                      {center.totalMoneyReceived
                        ? Number(center.totalMoneyReceived).toLocaleString(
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
        /* GLOBAL ORGANIZATION DRILL-DOWN VIEW (Nested Centers Breakdown) */
        <div className="space-y-4">
          {globalOrgData.length === 0 ? (
            <div className="p-8 text-center bg-white border rounded-lg text-gray-400">
              No global organization data found for this period.
            </div>
          ) : (
            globalOrgData.map((gOrg) => (
              <div
                key={gOrg.id}
                className="bg-white border rounded-lg shadow-sm overflow-hidden"
              >
                <div className="bg-gray-50 px-4 py-3 border-b flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900">{gOrg.name}</h3>
                    {gOrg.code && (
                      <span className="text-xs text-gray-500 font-mono">Code: {gOrg.code}</span>
                    )}
                  </div>

                  <span className="text-xs bg-blue-100 text-blue-800 font-medium px-2.5 py-0.5 rounded-full">
                    Total Global Services:{' '}
                    {gOrg.totalServices
                      ? gOrg.totalServices.toLocaleString()
                      : gOrg.centerBreakdown
                          ?.reduce((acc, c) => acc + (c.totalServices || 0), 0)
                          ?.toLocaleString()}
                  </span>
                </div>

                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                    <tr>
                      <th className="px-4 py-2">Center Name</th>
                      <th className="px-4 py-2">Services Rendered</th>
                      <th className="px-4 py-2">Money Received (ETB)</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {gOrg.centerBreakdown?.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-center text-gray-400 text-xs">
                          No center activity reported for this organization.
                        </td>
                      </tr>
                    ) : (
                      gOrg.centerBreakdown?.map((center, idx) => (
                        <tr key={center.centerId || idx} className="hover:bg-gray-50">
                          <td className="px-4 py-2.5 font-medium text-gray-900">
                            {center.centerName}
                          </td>

                          <td className="px-4 py-2.5">
                            {center.totalServices?.toLocaleString() || 0}
                          </td>

                          <td className="px-4 py-2.5">
                            {center.totalMoney
                              ? Number(center.totalMoney).toLocaleString(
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
            ))
          )}
        </div>
      )}
    </div>
  );
}