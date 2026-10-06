export default function StaffReportHeader({
  reportDate,
  minDate,
  maxDate,
  onDateChange,
}) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Daily Service Reporting
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Enter total services rendered and financial revenue collected.
          </p>
        </div>

        <div className="w-full lg:w-auto">
          <label
            htmlFor="report-date"
            className="block text-xs font-semibold text-slate-500 uppercase mb-1"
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
            className="w-full lg:w-auto px-3 py-2 border border-slate-300 bg-white text-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />

          <p className="text-xs text-slate-400 mt-1">
            You can submit for today or yesterday.
          </p>
        </div>
      </div>
    </div>
  );
}