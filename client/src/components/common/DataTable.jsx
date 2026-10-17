
import React from 'react';

export default function DataTable({
  columns = [],
  data = [],
  getRowKey,
  renderActions,
  emptyMessage = 'No data found.',
}) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
        {/* TABLE HEADER */}
        <thead className="bg-gray-50 dark:bg-slate-800">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-300 ${
                  column.className || ''
                }`}
              >
                {column.label}
              </th>
            ))}

            {renderActions && (
              <th
                scope="col"
                className="sticky right-0 z-10 whitespace-nowrap bg-gray-50 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:bg-slate-800 dark:text-slate-300"
              >
                Actions
              </th>
            )}
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody className="divide-y divide-gray-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (renderActions ? 1 : 0)}
                className="px-4 py-8 text-center text-sm text-gray-500 dark:text-slate-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={
                  getRowKey
                    ? getRowKey(row, index)
                    : row.id || index
                }
                className="transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/70"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`whitespace-nowrap px-4 py-3 text-sm text-gray-700 dark:text-slate-200 ${
                      column.className || ''
                    }`}
                  >
                    {column.render
                      ? column.render(row, index)
                      : row[column.key] ?? '-'}
                  </td>
                ))}

                {renderActions && (
                  <td className="sticky right-0 whitespace-nowrap bg-white px-4 py-3 text-right text-sm transition-colors dark:bg-slate-900">
                    {renderActions(row, index)}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}