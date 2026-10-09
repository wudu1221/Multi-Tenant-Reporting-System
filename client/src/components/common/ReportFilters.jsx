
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
  const periodOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'last30days', label: 'Last 30 Days' },
    { value: 'monthly', label: 'This Month' },
    { value: 'custom', label: 'Custom' },
  ];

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

  const inputClass =
    'w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-sm';

  const labelClass =
    'mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm';

  return (
    <div className="w-full min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-4">

      {/* PERIOD SELECTOR + RESET */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">

        {/* Period Selector */}
        <div className="w-full min-w-0 overflow-x-auto sm:w-auto">
          <div className="inline-flex min-w-max items-center gap-0.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {periodOptions.map((option) => {
              const isActive = filters.period === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handlePeriodChange(option.value)}
                  aria-pressed={isActive}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-200 sm:px-3.5 sm:text-sm ${
                    isActive
                      ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-700 dark:text-blue-300 dark:ring-slate-600'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/70 dark:hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset */}
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="self-start whitespace-nowrap text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-600 dark:text-slate-400 dark:decoration-slate-600 dark:hover:text-blue-400 sm:self-auto sm:text-sm"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* CUSTOM ETHIOPIAN DATE RANGE */}
      {filters.period === 'custom' && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:grid-cols-2 sm:gap-4">

          {/* Start Date */}
          <div className="w-full min-w-0">
            <label className={labelClass}>
              Start Date (Ethiopian)
            </label>

            <input
              type="text"
              inputMode="numeric"
              placeholder="YYYY-MM-DD"
              value={filters.startDate || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  startDate: e.target.value,
                })
              }
              className={inputClass}
            />

            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Example: 2019-02-29
            </p>
          </div>

          {/* End Date */}
          <div className="w-full min-w-0">
            <label className={labelClass}>
              End Date (Ethiopian)
            </label>

            <input
              type="text"
              inputMode="numeric"
              placeholder="YYYY-MM-DD"
              value={filters.endDate || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  endDate: e.target.value,
                })
              }
              className={inputClass}
            />

            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Example: 2019-02-29
            </p>
          </div>
        </div>
      )}

      {/* OPTIONAL ORGANIZATION AND STAFF FILTERS */}
      {(showOrgFilter || showStaffFilter) && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:grid-cols-2 sm:gap-4">

          {/* Organization Filter */}
          {showOrgFilter && (
            <div className="w-full min-w-0">
              <label className={labelClass}>
                Organization
              </label>

              <select
                value={filters.organizationId || ''}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    organizationId: e.target.value,
                  })
                }
                className={inputClass}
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

          {/* Staff Filter */}
          {showStaffFilter && (
            <div className="w-full min-w-0">
              <label className={labelClass}>
                Staff Member
              </label>

              <select
                value={filters.staffId || ''}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    staffId: e.target.value,
                  })
                }
                className={inputClass}
              >
                <option value="">All Staff</option>

                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.fullName}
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

