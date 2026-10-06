import React from 'react';
import { getCurrentEthiopianDate } from '../../utils/ethiopianDate.util';

export default function ReportFilters({
  filters,
  onFilterChange,
  onReset,
  showOrgFilter = false,
  showStaffFilter = false,
  organizations = [],
  staffList = [],
}) {
  const handlePeriodChange = (period) => {
    if (period === 'custom') {
      const todayEth = getCurrentEthiopianDate();
      onFilterChange({
        ...filters,
        period,
        startDate: filters.startDate || todayEth,
        endDate: filters.endDate || todayEth,
      });
    } else {
      onFilterChange({
        ...filters,
        period,
        startDate: '',
        endDate: '',
      });
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg border shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Period Selector Buttons */}
        <div className="flex items-center bg-gray-100 p-1 rounded-lg">
          {['daily', 'weekly', 'monthly', 'custom'].map((p) => (
            <button
              key={p}
              onClick={() => handlePeriodChange(p)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${
                filters.period === p
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        {onReset && (
          <button
            onClick={onReset}
            className="text-xs text-gray-500 hover:text-gray-700 underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Date Range Inputs in Ethiopian Calendar Format (When Custom Period Selected) */}
      {filters.period === 'custom' && (
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Start Date (Ethiopian)
            </label>
            <input
              type="text"
              placeholder="YYYY-MM-DD"
              value={filters.startDate || ''}
              onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value })}
              className="px-3 py-1.5 border rounded-md text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              End Date (Ethiopian)
            </label>
            <input
              type="text"
              placeholder="YYYY-MM-DD"
              value={filters.endDate || ''}
              onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value })}
              className="px-3 py-1.5 border rounded-md text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>
      )}

      {/* Optional Entity Filters */}
      {(showOrgFilter || showStaffFilter) && (
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t">
          {showOrgFilter && (
            <div className="min-w-[200px]">
              <label className="block text-xs font-medium text-gray-600 mb-1">Organization</label>
              <select
                value={filters.organizationId || ''}
                onChange={(e) => onFilterChange({ ...filters, organizationId: e.target.value })}
                className="w-full px-3 py-1.5 border rounded-md text-xs bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Organizations</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showStaffFilter && (
            <div className="min-w-[200px]">
              <label className="block text-xs font-medium text-gray-600 mb-1">Staff Member</label>
              <select
                value={filters.staffId || ''}
                onChange={(e) => onFilterChange({ ...filters, staffId: e.target.value })}
                className="w-full px-3 py-1.5 border rounded-md text-xs bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Staff</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
}