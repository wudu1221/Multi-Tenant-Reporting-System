import React from 'react';

export default function GlobalServiceForm({
  formData,
  setFormData,
  globalOrgs,
  error,
  editingService,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5"
    >
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Parent Global Organization */}
      <div>
        <label
          htmlFor="global-service-organization"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Parent Global Organization
        </label>

        <select
          id="global-service-organization"
          required
          value={formData.globalOrganizationId}
          onChange={(e) =>
            setFormData({
              ...formData,
              globalOrganizationId:
                e.target.value,
            })
          }
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="" disabled>
            Select an organization
          </option>

          {globalOrgs.map((org) => (
            <option
              key={org.id}
              value={org.id}
            >
              {org.name} ({org.code})
            </option>
          ))}
        </select>
      </div>

      {/* Service Name */}
      <div>
        <label
          htmlFor="global-service-name"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Service Name
        </label>

        <input
          id="global-service-name"
          type="text"
          required
          placeholder="e.g. Account Balance Check"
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

      {/* Service Code */}
      <div>
        <label
          htmlFor="global-service-code"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Service Code
        </label>

        <input
          id="global-service-code"
          type="text"
          required
          placeholder="e.g. GS-BAL-01"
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
          {editingService
            ? 'Save Changes'
            : 'Create Service'}
        </button>
      </div>
    </form>
  );
}