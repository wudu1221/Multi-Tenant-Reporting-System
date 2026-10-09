
export default function StaffReportHeader({
  reportDate,
  minDate,
  maxDate,
  onDateChange,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white">
            Daily Service Reporting
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enter total services rendered and financial revenue collected.
          </p>
        </div>

        <div className="w-full lg:w-auto">
          <label
            htmlFor="report-date"
            className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
          >
            Report Date
          </label>

          <input
            id="report-date"
            type="date"
            required
            min={minDate}
            max={maxDate}
            value={reportDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 color-scheme-light focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:[color-scheme:dark] lg:w-auto"
          />

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            You can submit for today or yesterday.
          </p>
        </div>
      </div>
    </div>
  );
}
