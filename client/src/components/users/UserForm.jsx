import React, { useEffect, useState } from 'react';

export default function UserForm({
  initialData = {},
  roles = [],
  centers = [],
  organizations = [],
  showCenterField = false,
  showOrganizationField = false,
  organizationRequired = false,
  disableRole = false,
  submitLabel = 'Save User',
  loading = false,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    role: '',
    centerId: '',
    organizationId: '',
  });

  const [error, setError] = useState('');
  // Only active organizations can be newly selected.
const activeOrganizations = organizations.filter(
  (organization) => organization.isActive !== false
);

// Check whether the user is currently assigned to an inactive organization.
const currentOrganizationIsInactive = Boolean(
  initialData.id &&
    initialData.organizationId &&
    organizations.some(
      (organization) =>
        organization.id === initialData.organizationId &&
        organization.isActive === false
    )
);

  useEffect(() => {
    setFormData({
      fullName: initialData.fullName || '',
      username: initialData.username || '',
      email: initialData.email || '',
      password: '',
      role: initialData.role || roles[0] || '',
      centerId: initialData.centerId || '',
      organizationId: initialData.organizationId || '',
    });

    setError('');
  }, [initialData, roles]);

  // Shared styling for text inputs and dropdowns.
  const fieldClassName =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-blue-400 dark:focus:ring-blue-400 dark:disabled:bg-slate-900 dark:disabled:text-slate-500';

  const labelClassName =
    'mb-1 block text-sm font-medium text-gray-700 dark:text-slate-200';

  const handleChange = (event) => {
    const { name, value } = event.target;

    setError('');

    if (name === 'role') {
      setFormData((current) => ({
        ...current,
        role: value,

        // SUPER_MANAGER cannot have a center.
        centerId:
          value === 'SUPER_MANAGER' ? '' : current.centerId,

        // MANAGER cannot have an organization.
        organizationId:
          value === 'MANAGER' ? '' : current.organizationId,
      }));

      return;
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    // Basic validation.
    if (!formData.fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    if (!formData.username.trim()) {
      setError('Username is required.');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!formData.role) {
      setError('Role is required.');
      return;
    }

    // Password is required when creating a user.
    if (!initialData.id && !formData.password) {
      setError('Password is required.');
      return;
    }

    // Center validation.
    if (
      showCenterField &&
      formData.role === 'CENTER_ADMIN' &&
      !formData.centerId
    ) {
      setError('Center is required for Center Admin.');
      return;
    }

    // Organization validation.
    if (
      organizationRequired &&
      formData.role === 'STAFF' &&
      !formData.organizationId
    ) {
      setError('Organization is required for staff.');
      return;
    }

    // Build payload.
    const payload = {
      fullName: formData.fullName.trim(),
      username: formData.username.trim(),
      email: formData.email.trim(),
      role: formData.role,
    };

    // Include password only when provided.
    // if (formData.password) {
    //   payload.password = formData.password;
    // }
    // TEMPORARY DEBUGGING — do not log the actual password.
console.log('UserForm password check:', {
  passwordEntered: formData.password.length > 0,
  passwordLength: formData.password.length,
});

if (formData.password.length > 0) {
  payload.password = formData.password;
}

console.log('UserForm payload keys:', Object.keys(payload));
console.log('UserForm payload includes password:', 'password' in payload);

    // Only CENTER_ADMIN can receive a centerId.
    if (showCenterField && formData.role === 'CENTER_ADMIN') {
      payload.centerId = formData.centerId || null;
    } else if (showCenterField) {
      payload.centerId = null;
    }

    // Only STAFF can receive an organizationId.
  
 // Only STAFF can receive an organizationId.
if (showOrganizationField && formData.role === 'STAFF') {
  const keepingExistingInactiveOrganization =
    Boolean(initialData.id) &&
    currentOrganizationIsInactive &&
    formData.organizationId === initialData.organizationId;

  // Do not send organizationId if the existing inactive assignment
  // has not changed. The backend will preserve the current assignment.
  if (!keepingExistingInactiveOrganization) {
    payload.organizationId = formData.organizationId || null;
  }
} else if (showOrganizationField) {
  // MANAGER cannot have an organization assignment.
  payload.organizationId = null;
}


    // Submit.
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to save user.'
      );
    }
  };

  const isManager = formData.role === 'MANAGER';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Full name */}
      <div>
        <label htmlFor="fullName" className={labelClassName}>
          Full Name
        </label>

        <input
          id="fullName"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={handleChange}
          disabled={loading}
          className={fieldClassName}
          placeholder="Enter full name"
        />
      </div>

      {/* Username */}
      <div>
        <label htmlFor="username" className={labelClassName}>
          Username
        </label>

        <input
          id="username"
          name="username"
          type="text"
          value={formData.username}
          onChange={handleChange}
          disabled={loading}
          className={fieldClassName}
          placeholder="Enter username"
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className={labelClassName}>
          Email
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          disabled={loading}
          className={fieldClassName}
          placeholder="Enter email"
        />
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className={labelClassName}>
          Password

          {initialData.id && (
            <span className="ml-1 text-xs font-normal text-gray-500 dark:text-slate-400">
              (leave blank to keep current password)
            </span>
          )}
        </label>

        <input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          disabled={loading}
          className={fieldClassName}
          placeholder={
            initialData.id
              ? 'Enter new password if changing'
              : 'Enter password'
          }
        />
      </div>

      {/* Role */}
      <div>
        <label htmlFor="role" className={labelClassName}>
          Role
        </label>

        <select
          id="role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          disabled={loading || disableRole}
          className={fieldClassName}
        >
          <option value="">Select role</option>

          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      {/* Center: only shown for CENTER_ADMIN */}
      {showCenterField && formData.role === 'CENTER_ADMIN' && (
        <div>
          <label htmlFor="centerId" className={labelClassName}>
            Center
          </label>

          <select
            id="centerId"
            name="centerId"
            value={formData.centerId}
            onChange={handleChange}
            disabled={loading}
            className={fieldClassName}
          >
            <option value="">Select center</option>

            {centers.map((center) => (
              <option key={center.id} value={center.id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Organization: hidden for MANAGER */}
      {showOrganizationField && !isManager && (
        <div>
          <label
            htmlFor="organizationId"
            className={labelClassName}
          >
            Organization

            {!organizationRequired && (
              <span className="ml-1 text-xs font-normal text-gray-500 dark:text-slate-400">
                (optional)
              </span>
            )}
          </label>

          
<select
  id="organizationId"
  name="organizationId"
  value={
    activeOrganizations.some(
      (organization) => organization.id === formData.organizationId
    )
      ? formData.organizationId
      : ''
  }
  onChange={handleChange}
  disabled={loading}
  className={fieldClassName}
>
  <option value="">
    {currentOrganizationIsInactive &&
    formData.organizationId === initialData.organizationId
      ? 'Current organization is inactive'
      : organizationRequired
        ? 'Select organization'
        : 'No organization'}
  </option>

  {activeOrganizations.map((organization) => (
    <option
      key={organization.id}
      value={organization.id}
    >
      {organization.name}
    </option>
  ))}
</select>

{currentOrganizationIsInactive &&
  formData.organizationId === initialData.organizationId && (
    <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
      Your current assignment is inactive. It will remain unchanged
      unless you select an active organization.
    </p>
  )}

        </div>
      )}

      {/* Buttons */}
      <div className="flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 dark:border-slate-700 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:w-auto"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-400 sm:w-auto"
        >
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
