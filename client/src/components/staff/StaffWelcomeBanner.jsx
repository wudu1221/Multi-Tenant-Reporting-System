import React from 'react';
import { Link } from 'react-router-dom';
import { FilePlus } from 'lucide-react';

export default function StaffWelcomeBanner() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-md sm:p-7 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold">
          Staff Overview
        </h1>

        <p className="mt-1 text-sm text-blue-100">
          Track your daily service outputs and revenue
          performance.
        </p>
      </div>

      <Link
        to="/staff/submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 sm:w-auto"
      >
        <FilePlus className="h-4 w-4" />
        Submit Daily Report
      </Link>
    </div>
  );
}