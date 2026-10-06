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
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        {/* Service information */}
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-800 break-words">
            {service.name}
          </h3>

          <p className="text-xs text-slate-400 mt-1">
            Code: {service.code || 'N/A'}
          </p>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full lg:w-auto">
          {/* Services Served */}
          <div>
            <label
              htmlFor={`service-count-${service.id}`}
              className="block text-xs font-medium text-slate-600 mb-1"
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
              className="w-full sm:w-32 px-3 py-2 border border-slate-300 bg-white text-slate-800 rounded-lg text-sm text-center font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Revenue */}
          <div>
            <label
              htmlFor={`revenue-${service.id}`}
              className="block text-xs font-medium text-slate-600 mb-1"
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
              className={`w-full sm:w-36 px-3 py-2 border rounded-lg text-sm text-center font-medium focus:outline-none ${
                isMoneyEnabled
                  ? 'border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500'
                  : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            />

            {!isMoneyEnabled && (
              <p className="text-[11px] text-slate-400 mt-1">
                Financial reporting disabled
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}