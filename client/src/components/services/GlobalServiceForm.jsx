
import React from 'react';

const labelClass =
  'mb-1 block text-sm font-medium text-slate-700 ' +
  'dark:text-slate-300';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 ' +
  'text-sm text-slate-900 placeholder:text-slate-400 ' +
  'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 ' +
  'dark:placeholder:text-slate-500';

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
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Parent Global Organization */}
      <div>
        <label
          htmlFor="global-service-organization"
          className={labelClass}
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
              globalOrganizationId: e.target.value,
            })
          }
          className={inputClass}
        >
          <option value="" disabled>
            Select an organization
          </option>

          {globalOrgs.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name} ({org.code})
            </option>
          ))}
        </select>
      </div>

      {/* Service Name */}
      <div>
        <label
          htmlFor="global-service-name"
          className={labelClass}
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
          className={inputClass}
        />
      </div>

      {/* Service Code */}
      <div>
        <label
          htmlFor="global-service-code"
          className={labelClass}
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
          className={`${inputClass} font-mono`}
        />
      </div>

      {/* Form buttons */}
      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 dark:border-slate-700 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        >
          {editingService ? 'Save Changes' : 'Create Service'}
        </button>
      </div>
    </form>
  );
}
