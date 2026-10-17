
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

      {/* Global Organization */}
      <div>
        <label
          htmlFor="global-organization"
          className={labelClass}
        >
          Global Template (Optional)
        </label>

        <select
          id="global-organization"
          value={formData.globalOrganizationId}
          onChange={onGlobalSelect}
          className={fieldClass}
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

        <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
          Selecting a global organization will automatically
          fill the name and code.
        </p>
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="local-organization-name"
          className={labelClass}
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
          className={fieldClass}
        />
      </div>

      {/* Code */}
      <div>
        <label
          htmlFor="local-organization-code"
          className={labelClass}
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
          {editingOrgId ? 'Save Changes' : 'Create Organization'}
        </button>
      </div>
    </form>
  );
}