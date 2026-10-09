
import React from 'react';

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  itemLabel = 'items',
  onPageChange,
}) {
  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const startItem =
    (currentPage - 1) * itemsPerPage + 1;

  const endItem = Math.min(
    currentPage * itemsPerPage,
    totalItems
  );

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  return (
    <div
      className="
        flex
        flex-col
        gap-3
        border-t
        border-gray-200
        dark:border-slate-800
        bg-gray-50
        dark:bg-slate-800
        p-4
        sm:flex-row
        sm:items-center
        sm:justify-between
      "
    >
      <div className="text-xs text-gray-500 dark:text-slate-400">
        Showing{' '}
        <span className="font-medium text-gray-700 dark:text-slate-200">
          {startItem}
        </span>{' '}
        to{' '}
        <span className="font-medium text-gray-700 dark:text-slate-200">
          {endItem}
        </span>{' '}
        of{' '}
        <span className="font-medium text-gray-700 dark:text-slate-200">
          {totalItems}
        </span>{' '}
        {itemLabel}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className="
            rounded-md
            border
            border-gray-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-900
            px-3
            py-1.5
            text-sm
            font-medium
            text-gray-700
            dark:text-slate-200
            transition
            hover:bg-gray-100
            dark:hover:bg-slate-700
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          Previous
        </button>

        <span className="px-2 text-sm text-gray-600 dark:text-slate-400">
          Page{' '}
          <span className="font-medium text-gray-900 dark:text-white">
            {currentPage}
          </span>{' '}
          of{' '}
          <span className="font-medium text-gray-900 dark:text-white">
            {totalPages}
          </span>
        </span>

        <button
          type="button"
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="
            rounded-md
            border
            border-gray-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-900
            px-3
            py-1.5
            text-sm
            font-medium
            text-gray-700
            dark:text-slate-200
            transition
            hover:bg-gray-100
            dark:hover:bg-slate-700
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          Next
        </button>
      </div>
    </div>
  );
}
