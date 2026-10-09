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
return ( <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6"> <div> <h3 className="font-bold text-slate-800 dark:text-white">
Daily Activity Breakdown </h3>
    <p className="text-xs text-slate-500 dark:text-slate-400">
      Visual comparison of services and revenue for
      the selected timeframe.
    </p>
  </div>

  {chartData.length === 0 ? (
    <div className="flex h-64 items-center justify-center text-center text-sm text-slate-400 dark:text-slate-500">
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
            stroke="var(--chart-grid, #E2E8F0)"
          />

          <XAxis
            dataKey="date"
            tickLine={false}
            tick={{
              fontSize: 12,
              fill: 'var(--chart-text, #64748B)',
            }}
            axisLine={{
              stroke: 'var(--chart-grid, #E2E8F0)',
            }}
          />

          <YAxis
            tickLine={false}
            tick={{
              fontSize: 12,
              fill: 'var(--chart-text, #64748B)',
            }}
            axisLine={{
              stroke: 'var(--chart-grid, #E2E8F0)',
            }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--chart-tooltip-bg, #FFFFFF)',
              color: 'var(--chart-tooltip-text, #0F172A)',
              borderRadius: '8px',
              border: '1px solid var(--chart-grid, #E2E8F0)',
            }}
            labelStyle={{
              color: 'var(--chart-tooltip-text, #0F172A)',
            }}
            itemStyle={{
              color: 'var(--chart-tooltip-text, #0F172A)',
            }}
            cursor={{
              fill: 'var(--chart-cursor, #F1F5F9)',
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
