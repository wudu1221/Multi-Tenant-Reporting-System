
import React from 'react';

export default function LocalServiceForm({
  formData,
  setFormData,
  localOrgs,
  availableGlobalServices,
  error,
  editingServiceId,
  onOrganizationChange,
  onGlobalSelect,
  onSubmit,
  onCancel,
}) {
  const labelClass =
    'mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300';

  const fieldClass =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500';

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Local Organization */}
      <div>
        <label
          htmlFor="local-service-organization"
          className={labelClass}
        >
          Local Organization
        </label>

        <select
          id="local-service-organization"
          required
          value={formData.organizationId}
          onChange={onOrganizationChange}
          className={fieldClass}
        >
          <option value="">-- Select Local Organization --</option>

          {localOrgs.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name} ({org.code})
            </option>
          ))}
        </select>
      </div>

      {/* Global Service Template */}
      <div>
        <label
          htmlFor="global-service-template"
          className={labelClass}
        >
          Global Service Template (Optional)
        </label>

        <select
          id="global-service-template"
          value={formData.globalServiceId}
          onChange={onGlobalSelect}
          disabled={!formData.organizationId}
          className={`${fieldClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500`}
        >
          <option value="">
            {!formData.organizationId
              ? '-- Select a Local Organization First --'
              : '-- No Global Link (Custom) --'}
          </option>

          {availableGlobalServices.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} ({service.code})
            </option>
          ))}
        </select>

        {formData.organizationId &&
          availableGlobalServices.length === 0 && (
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
              No global service templates available for this organization.
            </p>
          )}
      </div>

      {/* Service Name */}
      <div>
        <label
          htmlFor="local-service-name"
          className={labelClass}
        >
          Service Name
        </label>

        <input
          id="local-service-name"
          type="text"
          required
          value={formData.name}
          onChange={(e) =>
            setFormData({
              ...formData,
              name: e.target.value,
            })
          }
          className={fieldClass}
        />
      </div>

      {/* Code */}
      <div>
        <label
          htmlFor="local-service-code"
          className={labelClass}
        >
          Code
        </label>

        <input
          id="local-service-code"
          type="text"
          required
          value={formData.code}
          onChange={(e) =>
            setFormData({
              ...formData,
              code: e.target.value,
            })
          }
          className={`${fieldClass} font-mono`}
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 dark:border-slate-700 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {editingServiceId ? 'Save Changes' : 'Create Service'}
        </button>
      </div>
    </form>
  );
}