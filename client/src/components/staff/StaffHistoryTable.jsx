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
          <tr className="border-b bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600">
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

        <tbody className="divide-y divide-gray-200">
          {reports.map((report) => {
            const editable = isEditable(
              report.createdAt
            );

            const rawReportDate =
              report.reportDate || report.date;

            return (
              <tr
                key={report.id}
                className="transition hover:bg-gray-50"
              >
                {/* Report Date */}
                <td className="px-4 py-3.5 font-medium text-gray-800">
                  {formatDate(rawReportDate)}
                </td>

                {/* Submitted At */}
                <td className="px-4 py-3.5 text-xs text-gray-500">
                  {formatDateTime(report.createdAt)}
                </td>

                {/* Items */}
                <td className="px-4 py-3.5 text-gray-600">
                  {report.items?.length || 0} services
                </td>

                {/* Status */}
                <td className="px-4 py-3.5">
                  {editable ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                      Editable (48h)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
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
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-100"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  ) : (
                    <span className="text-xs italic text-gray-400">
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