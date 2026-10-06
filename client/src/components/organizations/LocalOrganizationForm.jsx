import React from 'react';

export default function LocalOrganizationForm({
  formData,
  setFormData,
  globalOrgs,
  error,
  editingOrgId,
  onGlobalSelect,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5"
    >
      {/* Error */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Global Organization */}
      <div>
        <label
          htmlFor="global-organization"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Global Template (Optional)
        </label>

        <select
          id="global-organization"
          value={formData.globalOrganizationId}
          onChange={onGlobalSelect}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">
            -- No Global Link (Custom) --
          </option>

          {globalOrgs.map((globalOrg) => (
            <option
              key={globalOrg.id}
              value={globalOrg.id}
            >
              {globalOrg.name} ({globalOrg.code})
            </option>
          ))}
        </select>

        <p className="mt-1 text-xs text-gray-500">
          Selecting a global organization will automatically
          fill the name and code.
        </p>
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="local-organization-name"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Name
        </label>

        <input
          id="local-organization-name"
          type="text"
          required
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
          htmlFor="local-organization-code"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Code
        </label>

        <input
          id="local-organization-code"
          type="text"
          required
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

      {/* Buttons */}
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
          {editingOrgId
            ? 'Save Changes'
            : 'Create Organization'}
        </button>
      </div>
    </form>
  );
}