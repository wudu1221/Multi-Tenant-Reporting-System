import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export default function StaffActivityChart({
  chartData,
}) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h3 className="font-bold text-slate-800">
          Daily Activity Breakdown
        </h3>

        <p className="text-xs text-slate-500">
          Visual comparison of services and revenue for
          the selected timeframe.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-center text-sm text-slate-400">
          No report data available for this time range.
        </div>
      ) : (
        <div className="h-64 w-full pt-4 sm:h-72">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: -10,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickLine={false}
                tick={{
                  fontSize: 12,
                  fill: '#64748B',
                }}
              />

              <YAxis
                tickLine={false}
                tick={{
                  fontSize: 12,
                  fill: '#64748B',
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                }}
              />

              <Bar
                dataKey="Services"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
                name="Services Rendered"
              />

              <Bar
                dataKey="Revenue"
                fill="#10B981"
                radius={[4, 4, 0, 0]}
                name="Revenue (ETB)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}