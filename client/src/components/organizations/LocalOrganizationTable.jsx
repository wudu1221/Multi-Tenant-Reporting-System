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
      <table className="min-w-[900px] w-full text-left text-sm text-gray-600">
        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-700">
          <tr>
            <th className="px-6 py-3">
              Name
            </th>

            <th className="px-6 py-3">
              Code
            </th>

            <th className="px-6 py-3">
              Mapped Global Org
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
          {organizations.map((org) => (
            <tr
              key={org.id}
              className="transition hover:bg-gray-50"
            >
              {/* Name */}
              <td className="px-6 py-4 font-medium text-gray-900">
                {org.name}
              </td>

              {/* Code */}
              <td className="px-6 py-4 font-mono text-xs text-gray-600">
                {org.code}
              </td>

              {/* Global Organization */}
              <td className="px-6 py-4">
                {org.globalOrganization?.name || (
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
                      org.id,
                      org.isActive
                    )
                  }
                  className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Click to change status"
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
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    org.moneyReportingEnabled
                      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="Click to change financial reporting"
                >
                  {org.moneyReportingEnabled
                    ? 'Enabled'
                    : 'Disabled'}
                </button>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(org)}
                    className="font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(org.id)}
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