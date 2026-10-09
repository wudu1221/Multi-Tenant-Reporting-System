import React from 'react';

export default function StaffMetricCard({
label,
value,
icon: Icon,
iconClassName = 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
}) {
return ( <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
<div
className={`rounded-lg p-3 ${iconClassName}`}
> <Icon className="h-6 w-6" /> </div>
  <div className="min-w-0">
    <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
      {label}
    </p>

    <p className="truncate text-lg font-bold text-slate-800 dark:text-white">
      {value}
    </p>
  </div>
</div>

);
}
