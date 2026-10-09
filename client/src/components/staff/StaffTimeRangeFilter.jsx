import React from 'react';
import { Calendar } from 'lucide-react';

export default function StaffTimeRangeFilter({
timeRange,
setTimeRange,
}) {
return ( <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"> <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100"> <Calendar className="h-4 w-4 text-slate-500 dark:text-slate-400" />
Key Performance Metrics </h2>
  <div className="grid grid-cols-3 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-medium transition-colors duration-200 dark:border-slate-700 dark:bg-slate-800 sm:flex">
    <button
      type="button"
      onClick={() => setTimeRange('week')}
      className={`rounded-lg px-2 py-1.5 transition sm:px-3 ${
        timeRange === 'week'
          ? 'bg-white font-semibold text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
      }`}
    >
      Past 7 Days
    </button>

    <button
      type="button"
      onClick={() => setTimeRange('month')}
      className={`rounded-lg px-2 py-1.5 transition sm:px-3 ${
        timeRange === 'month'
          ? 'bg-white font-semibold text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
      }`}
    >
      This Month
    </button>

    <button
      type="button"
      onClick={() => setTimeRange('all')}
      className={`rounded-lg px-2 py-1.5 transition sm:px-3 ${
        timeRange === 'all'
          ? 'bg-white font-semibold text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
      }`}
    >
      All Time
    </button>
  </div>
</div>

);
}
