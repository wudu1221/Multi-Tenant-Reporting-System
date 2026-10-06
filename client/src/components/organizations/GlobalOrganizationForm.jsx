import React from 'react';

export default function GlobalOrganizationForm({
  formData,
  setFormData,
  error,
  editingOrg,
  onSubmit,
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Name */}
      <div>
        <label
          htmlFor="global-org-name"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Official Name
        </label>

        <input
          id="global-org-name"
          type="text"
          required
          placeholder="e.g. Commercial Bank of Ethiopia"
          value={formData.name}
          onChange={(e) =>
            setFormData({
              ...formData,
              name: e.target.value,
            })
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Code */}
      <div>
        <label
          htmlFor="global-org-code"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Official Code
        </label>

        <input
          id="global-org-code"
          type="text"
          required
          placeholder="e.g. G-CBE"
          value={formData.code}
          onChange={(e) =>
            setFormData({
              ...formData,
              code: e.target.value,
            })
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {editingOrg ? 'Save Changes' : 'Create Organization'}
        </button>
      </div>
    </form>
  );
}