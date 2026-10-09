
import React from 'react';
import { Link } from 'react-router-dom';
import DashboardIcon from './DashboardIcon';

export default function StatCard({
  title,
  value,
  description,
  linkText,
  to,
  icon = 'activity',
  loading = false,
}) {
  return (
    <div className="group rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
            {title}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
          <DashboardIcon name={icon} className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="h-9 w-16 animate-pulse rounded-md bg-gray-200 dark:bg-slate-700" />
        ) : (
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {value}
          </p>
        )}
      </div>

      {description && (
        <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
          {description}
        </p>
      )}

      {to && linkText && (
        <Link
          to={to}
          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 transition-colors hover:text-blue-700 dark:hover:text-blue-300"
        >
          {linkText}

          <DashboardIcon
            name="arrow"
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}
