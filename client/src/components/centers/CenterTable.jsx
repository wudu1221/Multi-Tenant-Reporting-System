import React from 'react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';

export default function CenterTable({
  centers,
  onEdit,
  onToggleStatus,
}) {
  if (centers.length === 0) {
    return (
      <EmptyState message="No centers found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[850px] w-full text-left text-sm text-gray-600">
        <thead className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-700">
          <tr>
            <th className="px-6 py-3">Center Name</th>
            <th className="px-6 py-3">Center Code</th>
            <th className="px-6 py-3">Assigned Users</th>
            <th className="px-6 py-3">Local Organizations</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {centers.map((center) => (
            <tr
              key={center.id}
              className="transition hover:bg-gray-50"
            >
              {/* Center Name */}
              <td className="px-6 py-4 font-medium text-gray-900">
                {center.name}
              </td>

              {/* Center Code */}
              <td className="px-6 py-4 font-mono text-gray-600">
                {center.code}
              </td>

              {/* Users */}
              <td className="px-6 py-4">
                <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800">
                  {center._count?.users ?? 0} Users
                </span>
              </td>

              {/* Organizations */}
              <td className="px-6 py-4">
                <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800">
                  {center._count?.organizations ?? 0} Orgs
                </span>
              </td>

              {/* Status */}
              <td className="px-6 py-4">
                <button
                  type="button"
                  onClick={() => onToggleStatus(center)}
                  title={
                    center.isActive
                      ? 'Click to deactivate'
                      : 'Click to activate'
                  }
                  className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <StatusBadge isActive={center.isActive} />
                </button>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(center)}
                    className="font-medium text-blue-600 transition hover:text-blue-800 hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleStatus(center)}
                    className={`font-medium hover:underline ${
                      center.isActive
                        ? 'text-red-600'
                        : 'text-green-600'
                    }`}
                  >
                    {center.isActive
                      ? 'Deactivate'
                      : 'Activate'}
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