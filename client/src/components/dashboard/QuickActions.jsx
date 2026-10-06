import React from 'react';
import QuickAction from './QuickAction';

export default function QuickActions({
  title = 'Quick Actions',
  description,
  actions = [],
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-bold text-gray-900">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {actions.map((action) => (
          <QuickAction
            key={action.to}
            title={action.title}
            description={action.description}
            to={action.to}
            icon={action.icon}
          />
        ))}
      </div>
    </section>
  );
}