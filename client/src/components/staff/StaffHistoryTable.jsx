
import React from 'react';
import { Edit2, Lock } from 'lucide-react';
import EmptyState from '../common/EmptyState';

export default function StaffHistoryTable({
  reports,
  isEditable,
  formatDate,
  formatDateTime,
  onEdit,
}) {
  if (reports.length === 0) {
    return (
      <EmptyState message="No submitted reports found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[750px] w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600 transition-colors duration-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <th className="px-4 py-3.5">
              Report Date
            </th>

            <th className="px-4 py-3.5">
              Submitted At
            </th>

            <th className="px-4 py-3.5">
              Items Logged
            </th>

            <th className="px-4 py-3.5">
              Status
            </th>

            <th className="px-4 py-3.5 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 dark:divide-slate-800">
          {reports.map((report) => {
            const editable = isEditable(
              report.createdAt
            );

            const rawReportDate =
              report.reportDate || report.date;

            return (
              <tr
                key={report.id}
                className="transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-slate-800/70"
              >
                {/* Report Date */}
                <td className="px-4 py-3.5 font-medium text-gray-800 dark:text-slate-100">
                  {formatDate(rawReportDate)}
                </td>

                {/* Submitted At */}
                <td className="px-4 py-3.5 text-xs text-gray-500 dark:text-slate-400">
                  {formatDateTime(report.createdAt)}
                </td>

                {/* Items */}
                <td className="px-4 py-3.5 text-gray-600 dark:text-slate-300">
                  {report.items?.length || 0} services
                </td>

                {/* Status */}
                <td className="px-4 py-3.5">
                  {editable ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 dark:bg-green-950/60 dark:text-green-300">
                      Editable (48h)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-slate-800 dark:text-slate-300">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="px-4 py-3.5 text-right">
                  {editable ? (
                    <button
                      type="button"
                      onClick={() => onEdit(report)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/70"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  ) : (
                    <span className="text-xs italic text-gray-400 dark:text-slate-500">
                      Read-only
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
