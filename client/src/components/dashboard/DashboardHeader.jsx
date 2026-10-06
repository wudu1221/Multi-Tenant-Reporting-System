import React from 'react';

export default function DashboardHeader({
  title,
  description,
}) {
  return (
    <div className="space-y-1">
      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">
        {title}
      </h1>

      {description && (
        <p className="text-sm text-gray-500">
          {description}
        </p>
      )}
    </div>
  );
}