import React from 'react';
import { Calendar } from 'lucide-react';

export default function StaffTimeRangeFilter({
  timeRange,
  setTimeRange,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
        <Calendar className="h-4 w-4 text-slate-500" />
        Key Performance Metrics
      </h2>

      <div className="grid grid-cols-3 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-medium sm:flex">
        <button
          type="button"
          onClick={() => setTimeRange('week')}
          className={`rounded-lg px-2 py-1.5 transition sm:px-3 ${
            timeRange === 'week'
              ? 'bg-white font-semibold text-blue-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Past 7 Days
        </button>

        <button
          type="button"
          onClick={() => setTimeRange('month')}
          className={`rounded-lg px-2 py-1.5 transition sm:px-3 ${
            timeRange === 'month'
              ? 'bg-white font-semibold text-blue-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          This Month
        </button>

        <button
          type="button"
          onClick={() => setTimeRange('all')}
          className={`rounded-lg px-2 py-1.5 transition sm:px-3 ${
            timeRange === 'all'
              ? 'bg-white font-semibold text-blue-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Time
        </button>
      </div>
    </div>
  );
}