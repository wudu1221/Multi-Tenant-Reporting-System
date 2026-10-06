import React from 'react';
import { Link } from 'react-router-dom';
import DashboardIcon from './DashboardIcon';

export default function RecentActivity({
  title = 'Recent Activity',
  viewAllTo,
  viewAllText = 'View All',
  activities = [],
  loading = false,
  emptyMessage = 'No recent activity found.',
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <DashboardIcon name="activity" className="h-4.5 w-4.5" />
          </div>

          <h2 className="truncate text-base font-bold text-gray-900">
            {title}
          </h2>
        </div>

        {viewAllTo && (
          <Link
            to={viewAllTo}
            className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            {viewAllText}
          </Link>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 p-4 sm:p-5">
          <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-gray-200" />
        </div>
      ) : activities.length === 0 ? (
        <div className="px-4 py-10 text-center text-sm text-gray-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-gray-50 sm:px-5"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                <DashboardIcon name="activity" className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {activity.user?.fullName || 'System'}
                  </p>

                  <time className="shrink-0 text-xs text-gray-400">
                    {new Date(activity.createdAt).toLocaleString()}
                  </time>
                </div>

                <span className="mt-1 inline-flex max-w-full rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                  <span className="truncate">
                    {activity.action}
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}