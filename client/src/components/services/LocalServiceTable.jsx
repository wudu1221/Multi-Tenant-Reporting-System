
import React from 'react';

import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';

export default function LocalServiceTable({
  services,
  onToggleStatus,
  onToggleFinancials,
  onEdit,
  onDelete,
}) {
  if (services.length === 0) {
    return <EmptyState message="No local services found." />;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-slate-700">
      <table className="min-w-[1100px] w-full text-left text-sm text-gray-600 dark:text-slate-300">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase text-gray-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <tr>
            <th className="px-6 py-3">Service Name</th>
            <th className="px-6 py-3">Code</th>
            <th className="px-6 py-3">Organization</th>
            <th className="px-6 py-3">Mapped Global Service</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3">Financials</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
          {services.map((service) => (
            <tr
              key={service.id}
              className="transition hover:bg-gray-50 dark:hover:bg-slate-800/70"
            >
              <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                {service.name}
              </td>

              <td className="px-6 py-4 font-mono text-xs text-gray-600 dark:text-slate-400">
                {service.code}
              </td>

              <td className="px-6 py-4 text-gray-700 dark:text-slate-300">
                {service.organization?.name || '—'}
              </td>

              <td className="px-6 py-4 text-gray-700 dark:text-slate-300">
                {service.globalService?.name || (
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
                    onToggleStatus(service.id, service.isActive)
                  }
                  className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                  title="Click to change status"
                  aria-label={`Change status for ${service.name}`}
                >
                  <StatusBadge
                    isActive={service.isActive !== false}
                  />
                </button>
              </td>

              {/* Financial reporting */}
              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() =>
                    onToggleFinancials(
                      service.id,
                      service.moneyReportingEnabled
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                    service.moneyReportingEnabled
                      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:hover:bg-blue-900'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                  title="Click to change financial reporting"
                  aria-label={`Financial reporting ${
                    service.moneyReportingEnabled ? 'enabled' : 'disabled'
                  } for ${service.name}. Click to change.`}
                >
                  {service.moneyReportingEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(service)}
                    className="font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(service.id)}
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
