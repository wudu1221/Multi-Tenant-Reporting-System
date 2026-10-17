
import React from 'react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';

export default function CenterTable({
  centers,
  onEdit,
  onToggleStatus,
}) {
  if (centers.length === 0) {
    return <EmptyState message="No centers found." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm text-slate-600 dark:text-slate-300">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <tr>
            <th className="px-6 py-3">Center Name</th>
            <th className="px-6 py-3">Center Code</th>
            <th className="px-6 py-3">Assigned Users</th>
            <th className="px-6 py-3">Local Organizations</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
          {centers.map((center) => (
            <tr
              key={center.id}
              className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
            >
              {/* Center Name */}
              <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                {center.name}
              </td>

              {/* Center Code */}
              <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-300">
                {center.code}
              </td>

              {/* Assigned Users */}
              <td className="px-6 py-4">
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {center._count?.users ?? 0} Users
                </span>
              </td>

              {/* Local Organizations */}
              <td className="px-6 py-4">
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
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
                  aria-label={
                    `${center.isActive ? 'Deactivate' : 'Activate'} ${center.name}`
                  }
                  className="inline-flex rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                >
                  <StatusBadge isActive={center.isActive} />
                </button>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onEdit(center)}
                    className="font-medium text-blue-600 transition hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleStatus(center)}
                    className={`font-medium transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      center.isActive
                        ? 'text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300'
                        : 'text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300'
                    }`}
                  >
                    {center.isActive ? 'Deactivate' : 'Activate'}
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
