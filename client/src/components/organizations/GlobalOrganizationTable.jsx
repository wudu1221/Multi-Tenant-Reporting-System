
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
      <table className="w-full min-w-[700px] text-left text-sm text-slate-600 dark:text-slate-300">
        {/* TABLE HEADER */}
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <tr>
            <th className="px-6 py-3">
              Official Name
            </th>

            <th className="px-6 py-3">
              Official Code
            </th>

            <th className="px-6 py-3">
              Mapped Services
            </th>

            <th className="px-6 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
          {organizations.map((org) => (
            <tr
              key={org.id}
              className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
            >
              {/* ORGANIZATION NAME */}
              <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                {org.name}
              </td>

              {/* ORGANIZATION CODE */}
              <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-300">
                {org.code}
              </td>

              {/* MAPPED SERVICES */}
              <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                {org.globalServices?.length || 0}{' '}
                {(org.globalServices?.length || 0) === 1
                  ? 'service'
                  : 'services'}
              </td>

              {/* ACTIONS */}
              <td className="px-6 py-4">
                <div className="flex justify-end gap-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onEdit(org)}
                    className="font-medium text-blue-600 hover:text-blue-800 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(org.id)}
                    className="font-medium text-red-600 hover:text-red-800 hover:underline dark:text-red-400 dark:hover:text-red-300"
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
