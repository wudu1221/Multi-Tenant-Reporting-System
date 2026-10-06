import React from 'react';
import { Link } from 'react-router-dom';
import DashboardIcon from './DashboardIcon';

export default function QuickAction({
  title,
  description,
  to,
  icon = 'activity',
}) {
  return (
    <Link
      to={to}
      className="group flex min-h-[64px] items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-sm"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors group-hover:bg-blue-100 group-hover:text-blue-600">
        <DashboardIcon name={icon} className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-gray-800">
          {title}
        </p>

        {description && (
          <p className="mt-0.5 truncate text-xs text-gray-500">
            {description}
          </p>
        )}
      </div>

      <DashboardIcon
        name="arrow"
        className="h-4 w-4 shrink-0 text-gray-400 transition-all group-hover:translate-x-0.5 group-hover:text-blue-600"
      />
    </Link>
  );
}