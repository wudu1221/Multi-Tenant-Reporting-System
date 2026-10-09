import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { superManagerService } from '../../services/superManagerService';
import ReportFilters from '../../components/common/ReportFilters';

export default function SuperManagerDetailedDashboardPage({
  initialTab = 'global-organizations',
}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const selectedGlobalOrgId =
    searchParams.get('globalOrgId');

  const [globalOrgData, setGlobalOrgData] = useState([]);
  const [centerComparisonData, setCenterComparisonData] =
    useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    period: 'daily',
    startDate: '',
    endDate: '',
    centerId: '',
  });

  useEffect(() => {
    fetchGlobalDetailedData();
  }, [filters, initialTab, selectedGlobalOrgId]);

  const fetchGlobalDetailedData = async () => {
    try {
      setLoading(true);

      if (initialTab === 'centers') {
        const response =
          await superManagerService.compareCenters(filters);

        const payload = response?.data
          ? response.data
          : response;

        const centersList = Array.isArray(payload)
          ? payload
          : [];

        centersList.sort(
          (a, b) =>
            (b.totalServicesServed || 0) -
            (a.totalServicesServed || 0)
        );

        setCenterComparisonData(centersList);
      } else {
        const response =
          await superManagerService.compareGlobalOrganizations(
            filters
          );

        const payload = response?.data
          ? response.data
          : response;

        const allGlobalOrgs = Array.isArray(payload)
          ? payload
          : [];

        if (selectedGlobalOrgId) {
          const matched = allGlobalOrgs.filter(
            (org) => org.id === selectedGlobalOrgId
          );

          setGlobalOrgData(
            matched.length > 0
              ? matched
              : allGlobalOrgs
          );
        } else {
          setGlobalOrgData(allGlobalOrgs);
        }
      }
    } catch (err) {
      console.error(
        'Failed to load global detailed performance metrics:',
        err
      );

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
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {title}
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-3xl">
            {description}
          </p>
        </div>

        {initialTab === 'global-organizations' &&
          selectedGlobalOrgId && (
            <button
              onClick={() =>
                navigate(
                  '/super-manager/global-organizations'
                )
              }
              className="w-full sm:w-auto shrink-0 text-xs sm:text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3 py-2 rounded transition-colors"
            >
              Show All Global Organizations
            </button>
          )}
      </div>

      {/* Filters */}
      <ReportFilters
        filters={filters}
        onFilterChange={setFilters}
        isSuperManager={true}
      />

      {/* Content */}
      {loading ? (
        <div className="bg-white border rounded-lg p-8 sm:p-12 text-center text-sm text-gray-500">
          Loading global system metrics...
        </div>
      ) : initialTab === 'centers' ? (
        /* CENTER RANKING */
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 border-b text-[11px] sm:text-xs text-gray-700 uppercase">
                <tr>
                  <th className="px-4 sm:px-6 py-3">
                    Rank
                  </th>

                  <th className="px-4 sm:px-6 py-3">
                    Center Name
                  </th>

                  <th className="px-4 sm:px-6 py-3">
                    Center Code
                  </th>

                  <th className="px-4 sm:px-6 py-3">
                    Reports Submitted
                  </th>

                  <th className="px-4 sm:px-6 py-3">
                    Services Rendered
                  </th>

                  <th className="px-4 sm:px-6 py-3">
                    Total Money (ETB)
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {centerComparisonData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 sm:px-6 py-8 text-center text-sm text-gray-400"
                    >
                      No center activity records found for
                      this period.
                    </td>
                  </tr>
                ) : (
                  centerComparisonData.map(
                    (center, index) => (
                      <tr
                        key={center.id || index}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 sm:px-6 py-4 font-bold text-gray-400">
                          #{index + 1}
                        </td>

                        <td className="px-4 sm:px-6 py-4 font-medium">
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

                        <td className="px-4 sm:px-6 py-4 font-mono text-xs text-gray-500 whitespace-nowrap">
                          {center.code || 'N/A'}
                        </td>

                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          {center.totalReportsSubmitted ||
                            0}
                        </td>

                        <td className="px-4 sm:px-6 py-4 font-bold text-blue-600 whitespace-nowrap">
                          {center.totalServicesServed?.toLocaleString() ||
                            0}
                        </td>

                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          {center.totalMoneyReceived
                            ? Number(
                                center.totalMoneyReceived
                              ).toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 2,
                                }
                              )
                            : '0.00'}
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GLOBAL ORGANIZATION BREAKDOWN */
        <div className="space-y-4">
          {globalOrgData.length === 0 ? (
            <div className="p-8 text-center bg-white border rounded-lg text-sm text-gray-400">
              No global organization data found for this
              period.
            </div>
          ) : (
            globalOrgData.map((gOrg) => (
              <div
                key={gOrg.id}
                className="bg-white border rounded-lg shadow-sm overflow-hidden"
              >
                {/* Organization Header */}
                <div className="bg-gray-50 px-4 py-3 border-b">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 break-words">
                        {gOrg.name}
                      </h3>

                      {gOrg.code && (
                        <span className="text-xs text-gray-500 font-mono">
                          Code: {gOrg.code}
                        </span>
                      )}
                    </div>

                    <span className="self-start sm:self-auto text-xs bg-blue-100 text-blue-800 font-medium px-2.5 py-1 rounded-full whitespace-nowrap">
                      Total Global Services:{' '}
                      {gOrg.totalServices
                        ? gOrg.totalServices.toLocaleString()
                        : gOrg.centerBreakdown
                            ?.reduce(
                              (acc, c) =>
                                acc +
                                (c.totalServices || 0),
                              0
                            )
                            ?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>

                {/* Center Breakdown */}
                <div className="overflow-x-auto">
                  <table className="min-w-[650px] w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-100 text-[11px] sm:text-xs text-gray-700 uppercase">
                      <tr>
                        <th className="px-4 py-2.5">
                          Center Name
                        </th>

                        <th className="px-4 py-2.5">
                          Services Rendered
                        </th>

                        <th className="px-4 py-2.5">
                          Money Received (ETB)
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {gOrg.centerBreakdown?.length ===
                      0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-4 py-8 text-center text-sm text-gray-400"
                          >
                            No center activity reported for
                            this organization.
                          </td>
                        </tr>
                      ) : (
                        gOrg.centerBreakdown?.map(
                          (center, idx) => (
                            <tr
                              key={
                                center.centerId || idx
                              }
                              className="hover:bg-gray-50"
                            >
                              <td className="px-4 py-3 font-medium text-gray-900 max-w-[300px] break-words">
                                {center.centerName}
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                {center.totalServices?.toLocaleString() ||
                                  0}
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                {center.totalMoney
                                  ? Number(
                                      center.totalMoney
                                    ).toLocaleString(
                                      undefined,
                                      {
                                        minimumFractionDigits: 2,
                                      }
                                    )
                                  : '0.00'}
                              </td>
                            </tr>
                          )
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}