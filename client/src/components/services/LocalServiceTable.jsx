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
    return (
      <EmptyState message="No local services found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[1100px] w-full text-left text-sm text-gray-600">
        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-700">
          <tr>
            <th className="px-6 py-3">
              Service Name
            </th>

            <th className="px-6 py-3">
              Code
            </th>

            <th className="px-6 py-3">
              Organization
            </th>

            <th className="px-6 py-3">
              Mapped Global Service
            </th>

            <th className="px-6 py-3">
              Status
            </th>

            <th className="px-6 py-3">
              Financials
            </th>

            <th className="px-6 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {services.map((service) => (
            <tr
              key={service.id}
              className="transition hover:bg-gray-50"
            >
              <td className="px-6 py-4 font-medium text-gray-900">
                {service.name}
              </td>

              <td className="px-6 py-4 font-mono text-xs text-gray-600">
                {service.code}
              </td>

              <td className="px-6 py-4">
                {service.organization?.name || '—'}
              </td>

              <td className="px-6 py-4">
                {service.globalService?.name || (
                  <span className="italic text-gray-400">
                    Unmapped
                  </span>
                )}
              </td>

              {/* Status */}
              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() =>
                    onToggleStatus(
                      service.id,
                      service.isActive
                    )
                  }
                  className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Click to change status"
                >
                  <StatusBadge
                    isActive={
                      service.isActive !== false
                    }
                  />
                </button>
              </td>

              {/* Financials */}
              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() =>
                    onToggleFinancials(
                      service.id,
                      service.moneyReportingEnabled
                    )
                  }
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    service.moneyReportingEnabled
                      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="Click to change financial reporting"
                >
                  {service.moneyReportingEnabled
                    ? 'Enabled'
                    : 'Disabled'}
                </button>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(service)}
                    className="font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(service.id)}
                    className="font-medium text-red-600 transition hover:text-red-800 hover:underline"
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