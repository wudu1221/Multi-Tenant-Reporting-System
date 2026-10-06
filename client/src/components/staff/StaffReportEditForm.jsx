import React from 'react';

export default function StaffReportEditForm({
  editItems,
  selectedReport,
  formatDate,
  isUpdating,
  onItemChange,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4"
    >
      {/* Report items */}
      <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
        {editItems.map((item, index) => (
          <div
            key={item.id || index}
            className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
          >
            <p className="text-xs font-semibold text-gray-700">
              {item.serviceName}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Service Count */}
              <div>
                <label
                  htmlFor={`service-count-${index}`}
                  className="mb-1 block text-[11px] font-medium text-gray-500"
                >
                  Count
                </label>

                <input
                  id={`service-count-${index}`}
                  type="number"
                  min="0"
                  value={item.serviceCount}
                  onChange={(e) =>
                    onItemChange(
                      index,
                      'serviceCount',
                      e.target.value
                    )
                  }
                  className="w-full rounded-md border border-gray-300 bg-white px-2.5 py-2 text-xs text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Revenue */}
              <div>
                <label
                  htmlFor={`money-received-${index}`}
                  className="mb-1 block text-[11px] font-medium text-gray-500"
                >
                  Revenue (ETB)
                </label>

                <input
                  id={`money-received-${index}`}
                  type="number"
                  min="0"
                  step="0.01"
                  disabled={
                    !item.moneyReportingEnabled
                  }
                  value={
                    item.moneyReportingEnabled
                      ? item.moneyReceived
                      : ''
                  }
                  onChange={(e) =>
                    onItemChange(
                      index,
                      'moneyReceived',
                      e.target.value
                    )
                  }
                  className={`w-full rounded-md border px-2.5 py-2 text-xs focus:outline-none ${
                    item.moneyReportingEnabled
                      ? 'border-gray-300 bg-white text-gray-800 focus:ring-1 focus:ring-blue-500'
                      : 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                  }`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isUpdating}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isUpdating}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdating
            ? 'Saving...'
            : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}