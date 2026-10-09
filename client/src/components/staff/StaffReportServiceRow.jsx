
export default function StaffReportServiceRow({
  service,
  values,
  onChange,
}) {
  const isMoneyEnabled =
    service.moneyReportingEnabled ??
    service.hasFinancials ??
    true;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Service information */}
        <div className="min-w-0">
          <h3 className="break-words font-semibold text-slate-800 dark:text-slate-100">
            {service.name}
          </h3>

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Code: {service.code || 'N/A'}
          </p>
        </div>

        {/* Inputs */}
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:w-auto">
          {/* Services Served */}
          <div>
            <label
              htmlFor={`service-count-${service.id}`}
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Services Served
            </label>

            <input
              id={`service-count-${service.id}`}
              type="number"
              min="0"
              required
              placeholder="0"
              value={values?.serviceCount ?? ''}
              onChange={(e) =>
                onChange(
                  service.id,
                  'serviceCount',
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:w-32"
            />
          </div>

          {/* Revenue */}
          <div>
            <label
              htmlFor={`revenue-${service.id}`}
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Revenue (ETB)
            </label>

            <input
              id={`revenue-${service.id}`}
              type="number"
              min="0"
              step="0.01"
              required={isMoneyEnabled}
              placeholder={isMoneyEnabled ? '0.00' : 'N/A'}
              disabled={!isMoneyEnabled}
              value={
                isMoneyEnabled
                  ? values?.moneyReceived ?? ''
                  : ''
              }
              onChange={(e) =>
                onChange(
                  service.id,
                  'moneyReceived',
                  e.target.value
                )
              }
              className={`w-full rounded-lg border px-3 py-2 text-center text-sm font-medium focus:outline-none ${
                isMoneyEnabled
                  ? 'border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
              } sm:w-36`}
            />

            {!isMoneyEnabled && (
              <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                Financial reporting disabled
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
