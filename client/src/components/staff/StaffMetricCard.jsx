import React from 'react';

export default function StaffMetricCard({
  label,
  value,
  icon: Icon,
  iconClassName = 'bg-blue-100 text-blue-600',
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div
        className={`rounded-lg p-3 ${iconClassName}`}
      >
        <Icon className="h-6 w-6" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase text-slate-500">
          {label}
        </p>

        <p className="truncate text-lg font-bold text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}