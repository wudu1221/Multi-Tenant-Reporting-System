
import React from 'react';

import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';

export default function LocalOrganizationTable({
  organizations,
  onToggleStatus,
  onToggleFinancials,
  onEdit,
  onDelete,
}) {
  if (organizations.length === 0) {
    return (
      <EmptyState message="No local organizations found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[900px] w-full text-left text-sm text-gray-600 dark:text-slate-300">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase text-gray-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <tr>
            <th className="px-6 py-3">Name</th>
            <th className="px-6 py-3">Code</th>
            <th className="px-6 py-3">Mapped Global Org</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3">Financials</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
          {organizations.map((org) => (
            <tr
              key={org.id}
              className="transition hover:bg-gray-50 dark:hover:bg-slate-800/70"
            >
              {/* Name */}
              <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                {org.name}
              </td>

              {/* Code */}
              <td className="px-6 py-4 font-mono text-xs text-gray-600 dark:text-slate-400">
                {org.code}
              </td>

              {/* Global Organization */}
              <td className="px-6 py-4 text-gray-700 dark:text-slate-300">
                {org.globalOrganization?.name || (
                  <span className="italic text-gray-400 dark:text-slate-500">
                    Unmapped
                  </span>
                )}
              </td>

              {/* Status */}
              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() =>
                    onToggleStatus(org.id, org.isActive)
                  }
                  className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                  title="Click to change status"
                  aria-label={`Change status for ${org.name}`}
                >
                  <StatusBadge
                    isActive={org.isActive !== false}
                  />
                </button>
              </td>

              {/* Financial Reporting */}
              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() =>
                    onToggleFinancials(
                      org.id,
                      org.moneyReportingEnabled
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                    org.moneyReportingEnabled
                      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:hover:bg-blue-900'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                  title="Click to change financial reporting"
                  aria-label={`Financial reporting ${
                    org.moneyReportingEnabled ? 'enabled' : 'disabled'
                  } for ${org.name}. Click to change.`}
                >
                  {org.moneyReportingEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(org)}
                    className="font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(org.id)}
                    className="font-medium text-red-600 transition hover:text-red-800 hover:underline dark:text-red-400 dark:hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}