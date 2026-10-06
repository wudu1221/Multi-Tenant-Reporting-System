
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

  // ============================================================
  // HANDLE FORM CHANGES
  // ============================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setError('');

    if (name === 'role') {
      setFormData((current) => ({
        ...current,
        role: value,

        // SUPER_MANAGER cannot have a center
        centerId:
          value === 'SUPER_MANAGER'
            ? ''
            : current.centerId,

        // MANAGER cannot have an organization
        organizationId:
          value === 'MANAGER'
            ? ''
            : current.organizationId,
      }));

      return;
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // ============================================================
  // HANDLE SUBMIT
  // ============================================================

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    // ----------------------------------------------------------
    // BASIC VALIDATION
    // ----------------------------------------------------------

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

    // Password is required only when creating a user
    if (!initialData.id && !formData.password) {
      setError('Password is required.');
      return;
    }

    // ----------------------------------------------------------
    // CENTER VALIDATION
    // ----------------------------------------------------------

    // Center is required only when the selected role is
    // CENTER_ADMIN.
    if (
      showCenterField &&
      formData.role === 'CENTER_ADMIN' &&
      !formData.centerId
    ) {
      setError('Center is required for Center Admin.');
      return;
    }

    // ----------------------------------------------------------
    // ORGANIZATION VALIDATION
    // ----------------------------------------------------------

    if (
      organizationRequired &&
      formData.role === 'STAFF' &&
      !formData.organizationId
    ) {
      setError('Organization is required for staff.');
      return;
    }

    // ----------------------------------------------------------
    // BUILD PAYLOAD
    // ----------------------------------------------------------

    const payload = {
      fullName: formData.fullName.trim(),
      username: formData.username.trim(),
      email: formData.email.trim(),
      role: formData.role,
    };

    // Only include password when provided
    if (formData.password) {
      payload.password = formData.password;
    }

    // ----------------------------------------------------------
    // CENTER
    // ----------------------------------------------------------

    // Only CENTER_ADMIN can receive a centerId.
    if (
      showCenterField &&
      formData.role === 'CENTER_ADMIN'
    ) {
      payload.centerId = formData.centerId || null;
    } else if (showCenterField) {
      // Explicitly clear the center for roles such as
      // SUPER_MANAGER.
      payload.centerId = null;
    }

    // ----------------------------------------------------------
    // ORGANIZATION
    // ----------------------------------------------------------

    // Only STAFF can receive an organizationId.
    if (
      showOrganizationField &&
      formData.role === 'STAFF'
    ) {
      payload.organizationId =
        formData.organizationId || null;
    } else if (showOrganizationField) {
      // Explicitly clear organization for MANAGER.
      payload.organizationId = null;
    }

    // ----------------------------------------------------------
    // SUBMIT
    // ----------------------------------------------------------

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
      {/* ======================================================
          ERROR
      ======================================================= */}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ======================================================
          FULL NAME
      ======================================================= */}

      <div>
        <label
          htmlFor="fullName"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Full Name
        </label>

        <input
          id="fullName"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={handleChange}
          disabled={loading}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="Enter full name"
        />
      </div>

      {/* ======================================================
          USERNAME
      ======================================================= */}

      <div>
        <label
          htmlFor="username"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Username
        </label>

        <input
          id="username"
          name="username"
          type="text"
          value={formData.username}
          onChange={handleChange}
          disabled={loading}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="Enter username"
        />
      </div>

      {/* ======================================================
          EMAIL
      ======================================================= */}

      <div>
        <label
          htmlFor="email"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Email
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          disabled={loading}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="Enter email"
        />
      </div>

      {/* ======================================================
          PASSWORD
      ======================================================= */}

      <div>
        <label
          htmlFor="password"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Password

          {initialData.id && (
            <span className="ml-1 text-xs font-normal text-gray-500">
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
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder={
            initialData.id
              ? 'Enter new password if changing'
              : 'Enter password'
          }
        />
      </div>

      {/* ======================================================
          ROLE
      ======================================================= */}

      <div>
        <label
          htmlFor="role"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Role
        </label>

        <select
          id="role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          disabled={loading || disableRole}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        >
          <option value="">Select role</option>

          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      {/* ======================================================
          CENTER
          
          Only CENTER_ADMIN sees the Center field.
          
          SUPER_MANAGER:
          - Center field disappears
          - centerId is cleared
      ======================================================= */}

      {showCenterField &&
        formData.role === 'CENTER_ADMIN' && (
          <div>
            <label
              htmlFor="centerId"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Center
            </label>

            <select
              id="centerId"
              name="centerId"
              value={formData.centerId}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">Select center</option>

              {centers.map((center) => (
                <option
                  key={center.id}
                  value={center.id}
                >
                  {center.name}
                </option>
              ))}
            </select>
          </div>
        )}

      {/* ======================================================
          ORGANIZATION
          
          MANAGER:
          - Organization field disappears
          - organizationId is cleared
          
          STAFF:
          - Organization field appears
      ======================================================= */}

      {showOrganizationField && !isManager && (
        <div>
          <label
            htmlFor="organizationId"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Organization

            {!organizationRequired && (
              <span className="ml-1 text-xs font-normal text-gray-500">
                (optional)
              </span>
            )}
          </label>

          <select
            id="organizationId"
            name="organizationId"
            value={formData.organizationId}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          >
            <option value="">
              {organizationRequired
                ? 'Select organization'
                : 'No organization'}
            </option>

            {organizations.map((organization) => (
              <option
                key={organization.id}
                value={organization.id}
              >
                {organization.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ======================================================
          BUTTONS
      ======================================================= */}

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

