import React from 'react';
import EmptyState from '../common/EmptyState';

export default function GlobalOrganizationTable({
  organizations,
  onEdit,
  onDelete,
}) {
  if (organizations.length === 0) {
    return (
      <EmptyState message="No global organizations found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[700px] w-full text-left text-sm text-gray-600">
        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-700">
          <tr>
            <th className="px-6 py-3">Official Name</th>
            <th className="px-6 py-3">Official Code</th>
            <th className="px-6 py-3">Mapped Services</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {organizations.map((org) => (
            <tr
              key={org.id}
              className="transition hover:bg-gray-50"
            >
              <td className="px-6 py-4 font-medium text-gray-900">
                {org.name}
              </td>

              <td className="px-6 py-4 font-mono text-gray-600">
                {org.code}
              </td>

              <td className="px-6 py-4">
                {org.globalServices?.length || 0} services
              </td>

              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(org)}
                    className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(org.id)}
                    className="font-medium text-red-600 hover:text-red-800 hover:underline"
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