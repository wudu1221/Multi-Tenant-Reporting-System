
import React, { useState, useEffect, useMemo } from 'react';

import { Users, Search } from 'lucide-react';

import { centerAdminService } from '../../services/centerAdminService';

// Reusable UI components
import PageHeader from '../../components/common/PageHeader';
import SearchBox from '../../components/common/SearchBox';
import StatusBadge from '../../components/common/StatusBadge';
import RoleBadge from '../../components/common/RoleBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import UserForm from '../../components/users/UserForm';

// Keep this outside the component so UserForm does not reset while typing.
const CENTER_USER_ROLES = ['STAFF', 'MANAGER'];

export default function StaffPage() {
  // ============================================================
  // DATA
  // ============================================================

  const [users, setUsers] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  // ============================================================
  // SEARCH & PAGINATION
  // ============================================================

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // ============================================================
  // MODAL
  // ============================================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);

  // ============================================================
  // THEME-AWARE STYLES
  // ============================================================

  const cardClass =
    'rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-900';

  const headingClass =
    'text-xl font-bold text-gray-900 dark:text-white sm:text-2xl';

  const descriptionClass =
    'mt-1 text-sm text-gray-500 dark:text-slate-400';

  const selectClass =
    'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white';

  // ============================================================
  // FETCH DATA
  // ============================================================

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [usersData, orgsData] = await Promise.all([
        centerAdminService.getUsers(),
        centerAdminService.getOrganizations(),
      ]);

      setUsers(usersData || []);
      setOrgs(orgsData || []);
    } catch (err) {
      console.error('Failed to load center staff:', err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SEARCH
  // ============================================================

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  // ============================================================
  // FILTER USERS
  // ============================================================

  const filteredUsers = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) {
      return users;
    }

    return users.filter((user) => {
      return (
        user.fullName?.toLowerCase().includes(searchTerm) ||
        user.username?.toLowerCase().includes(searchTerm) ||
        user.email?.toLowerCase().includes(searchTerm) ||
        user.role?.toLowerCase().includes(searchTerm) ||
        user.organization?.name?.toLowerCase().includes(searchTerm)
      );
    });
  }, [users, search]);

  // ============================================================
  // PAGINATION
  // ============================================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage)
  );

  // Ensure the selected page remains valid after filtering or updates.
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== safePage) {
      setPage(safePage);
    }
  }, [page, safePage]);

  const startIndex = (safePage - 1) * itemsPerPage;

  const paginatedUsers = useMemo(() => {
    return filteredUsers.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [filteredUsers, startIndex, itemsPerPage]);

  // Change rows per page
  const handleItemsPerPageChange = (event) => {
    setItemsPerPage(Number(event.target.value));
    setPage(1);
  };

  // ============================================================
  // OPEN MODAL
  // ============================================================

  const handleOpenModal = (user = null) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  // ============================================================
  // CLOSE MODAL
  // ============================================================

  const handleCloseModal = () => {
    if (saving) {
      return;
    }

    setIsModalOpen(false);
    setEditingUser(null);
  };

  // ============================================================
  // SAVE USER
  // ============================================================

  const handleSubmit = async (formData) => {
    try {
      setSaving(true);

      if (editingUser) {
        await centerAdminService.updateUser(
          editingUser.id,
          formData
        );
      } else {
        await centerAdminService.createUser(formData);
      }

      setIsModalOpen(false);
      setEditingUser(null);

      await fetchInitialData();

      // Return to the first page after creating/updating.
      setPage(1);
    } catch (err) {
      // Allow UserForm to display the backend error.
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // ACTIVATE / DEACTIVATE
  // ============================================================

  const handleToggleStatus = async (user) => {
    try {
      await centerAdminService.toggleUserStatus(
        user.id,
        !user.isActive
      );

      await fetchInitialData();
    } catch (err) {
      console.error('Failed to update user status:', err);
    }
  };

  // ============================================================
  // TABLE COLUMNS
  // ============================================================

  const columns = [
    {
      key: 'fullName',
      label: 'Full Name',
    },
    {
      key: 'username',
      label: 'Username',
    },
    {
      key: 'email',
      label: 'Email',
    },
    {
      key: 'role',
      label: 'Role',
      render: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: 'organization',
      label: 'Organization',
      render: (user) =>
        user.organization?.name || 'Center Level',
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (user) => (
        <StatusBadge isActive={user.isActive} />
      ),
    },
  ];

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* PAGE HEADER */}
      <PageHeader
        title="Center Staff Management"
        description="Manage local staff and a manager assigned to this center."
        actionLabel="+ Add Center User"
        onAction={() => handleOpenModal()}
      />

{/* STAFF SUMMARY CARDS */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
  {/* TOTAL STAFF */}
  <div className={`${cardClass} flex items-center gap-4 p-5`}>
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
      <Users className="h-6 w-6" />
    </div>

    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Total Staff
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
        {loading ? '—' : users.length}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        All staff and managers in this center
      </p>
    </div>
  </div>

  {/* MATCHING STAFF */}
  <div className={`${cardClass} flex items-center gap-4 p-5`}>
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
      <Search className="h-6 w-6" />
    </div>

    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Matching Staff
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
        {loading ? '—' : filteredUsers.length}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {search.trim()
          ? 'Staff members matching your search'
          : 'Currently matching all staff'}
      </p>
    </div>
  </div>
</div>


      {/* SEARCH */}
      <div className={cardClass}>
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name, username, email, role or organization..."
          />
        </div>
      </div>

      {/* STAFF TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-900">
        {/* TABLE HEADER / COUNT / ROWS PER PAGE */}
        <div className="flex flex-col gap-4 border-b border-gray-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Staff List
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              {loading
                ? 'Loading staff records...'
                : filteredUsers.length === 0
                  ? 'Showing 0 of 0 matching staff members'
                  : `Showing ${startIndex + 1}–${Math.min(
                      startIndex + paginatedUsers.length,
                      filteredUsers.length
                    )} of ${filteredUsers.length} matching staff members`}
            </p>
          </div>

          {!loading && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="staff-rows-per-page"
                className="whitespace-nowrap text-sm text-gray-600 dark:text-slate-300"
              >
                Rows per page:
              </label>

              <select
                id="staff-rows-per-page"
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
                className={selectClass}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          )}
        </div>

        {/* TABLE CONTENT */}
        {loading ? (
          <LoadingState message="Loading staff..." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            message={
              search.trim()
                ? 'No staff members match your search.'
                : 'No staff members found.'
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={paginatedUsers}
            getRowKey={(user) => user.id}
            renderActions={(user) => (
              <div className="flex items-center justify-end gap-2">
                {/* EDIT */}
                <button
                  type="button"
                  onClick={() => handleOpenModal(user)}
                  className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/60"
                >
                  Edit
                </button>

                {/* ACTIVATE / DEACTIVATE */}
                <button
                  type="button"
                  onClick={() => handleToggleStatus(user)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                    user.isActive
                      ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50'
                      : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300 dark:hover:bg-green-900/50'
                  }`}
                >
                  {user.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            )}
          />
        )}

        {/* PAGINATION */}
        {!loading && filteredUsers.length > 0 && (
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredUsers.length}
            itemsPerPage={itemsPerPage}
            itemLabel="staff members"
            onPageChange={setPage}
          />
        )}
      </div>

      {/* USER MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingUser
            ? 'Edit Center User'
            : 'Add Center User'
        }
        size="md"
      >
        <UserForm
          initialData={editingUser || {}}
          roles={CENTER_USER_ROLES}
          organizations={orgs}
          showCenterField={false}
          showOrganizationField={true}
          organizationRequired={false}
          submitLabel={
            editingUser ? 'Update User' : 'Create User'
          }
          loading={saving}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
}