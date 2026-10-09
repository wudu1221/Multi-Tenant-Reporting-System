
import React from 'react';

export default function CenterForm({
  formData,
  setFormData,
  error,
  editingCenter,
  onSubmit,
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Center Name */}
      <div>
        <label
          htmlFor="center-name"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300"
        >
          Center Name
        </label>

        <input
          id="center-name"
          type="text"
          required
          placeholder="e.g. Arada Center"
          value={formData.name}
          onChange={(e) =>
            setFormData({
              ...formData,
              name: e.target.value,
            })
          }
          className="
            w-full
            rounded-md
            border
            border-gray-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-800
            px-3
            py-2
            text-sm
            text-gray-900
            dark:text-white
            placeholder:text-gray-400
            dark:placeholder:text-slate-500
            focus:border-blue-500
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        />
      </div>

      {/* Center Code */}
      <div>
        <label
          htmlFor="center-code"
          className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300"
        >
          Center Code
        </label>

        <input
          id="center-code"
          type="text"
          required
          placeholder="e.g. ARD-01"
          value={formData.code}
          onChange={(e) =>
            setFormData({
              ...formData,
              code: e.target.value,
            })
          }
          className="
            w-full
            rounded-md
            border
            border-gray-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-800
            px-3
            py-2
            text-sm
            font-mono
            text-gray-900
            dark:text-white
            placeholder:text-gray-400
            dark:placeholder:text-slate-500
            focus:border-blue-500
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        />
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {editingCenter ? 'Save Changes' : 'Create Center'}
        </button>
      </div>
    </form>
  );
}

