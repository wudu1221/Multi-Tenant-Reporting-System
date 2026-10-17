
import React from 'react';
import EmptyState from '../common/EmptyState';

export default function GlobalServiceTable({
  services,
  onEdit,
  onDelete,
}) {
  if (services.length === 0) {
    return <EmptyState message="No global services found." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[750px] text-left text-sm text-slate-600 dark:text-slate-300">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <tr>
            <th className="px-6 py-3">Service Name</th>
            <th className="px-6 py-3">Service Code</th>
            <th className="px-6 py-3">Parent Organization</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
          {services.map((service) => (
            <tr
              key={service.id}
              className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
            >
              <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                {service.name}
              </td>

              <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-300">
                {service.code}
              </td>

              <td className="px-6 py-4">
                <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300">
                  {service.globalOrganization?.name || 'N/A'}
                </span>
              </td>

              <td className="px-6 py-4">
                <div className="flex justify-end gap-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onEdit(service)}
                    className="font-medium text-blue-600 transition hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(service.id)}
                    className="font-medium text-red-600 transition hover:text-red-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-400 dark:hover:text-red-300"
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
