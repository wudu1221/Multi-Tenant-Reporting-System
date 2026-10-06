import React from 'react';

import EmptyState from '../common/EmptyState';

export default function GlobalServiceTable({
  services,
  onEdit,
  onDelete,
}) {
  if (services.length === 0) {
    return (
      <EmptyState message="No global services found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[750px] w-full text-left text-sm text-gray-600">
        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-700">
          <tr>
            <th className="px-6 py-3">
              Service Name
            </th>

            <th className="px-6 py-3">
              Service Code
            </th>

            <th className="px-6 py-3">
              Parent Organization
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

              <td className="px-6 py-4 font-mono text-gray-600">
                {service.code}
              </td>

              <td className="px-6 py-4">
                <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                  {service.globalOrganization?.name || 'N/A'}
                </span>
              </td>

              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(service)}
                    className="font-medium text-blue-600 transition hover:text-blue-800 hover:underline"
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