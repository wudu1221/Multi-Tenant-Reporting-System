import React from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';

export default function StaffRecentActivity({
  reports,
}) {
  const recentReports = reports.slice(0, 5);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 font-bold text-slate-800">
          <History className="h-4 w-4 text-slate-500" />
          Recent Activity Log
        </h2>

        <Link
          to="/staff/history"
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          View All History
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {recentReports.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No recent submissions found.
          </p>
        ) : (
          recentReports.map((report) => (
            <div
              key={report.id}
              className="flex flex-col gap-2 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-slate-700">
                  {new Date(
                    report.reportDate || report.date
                  ).toLocaleDateString()}
                </p>

                <p className="text-slate-400">
                  {report.items?.length || 0}{' '}
                  service entries logged
                </p>
              </div>

              <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
                Logged
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}