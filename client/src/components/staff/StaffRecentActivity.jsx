import React from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';

export default function StaffRecentActivity({
reports,
}) {
const recentReports = reports.slice(0, 5);

return ( <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6"> <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"> <h2 className="flex items-center gap-2 font-bold text-slate-800 dark:text-white"> <History className="h-4 w-4 text-slate-500 dark:text-slate-400" />
Recent Activity Log </h2>
    <Link
      to="/staff/history"
      className="text-xs font-semibold text-blue-600 transition hover:underline dark:text-blue-400"
    >
      View All History
    </Link>
  </div>

  <div className="divide-y divide-slate-100 dark:divide-slate-800">
    {recentReports.length === 0 ? (
      <p className="py-4 text-center text-xs text-slate-400 dark:text-slate-500">
        No recent submissions found.
      </p>
    ) : (
      recentReports.map((report) => (
        <div
          key={report.id}
          className="flex flex-col gap-2 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-200">
              {new Date(
                report.reportDate || report.date
              ).toLocaleDateString()}
            </p>

            <p className="text-slate-400 dark:text-slate-500">
              {report.items?.length || 0}{' '}
              service entries logged
            </p>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Logged
          </span>
        </div>
      ))
    )}
  </div>
</div>
);
}
