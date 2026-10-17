import React, { useEffect, useState } from 'react';
import { Users, Search } from 'lucide-react';
import { superAdminService } from '../../services/superAdminService';

// Reusable common components
import PageHeader from '../../components/common/PageHeader';
import SearchBox from '../../components/common/SearchBox';
import StatusBadge from '../../components/common/StatusBadge';
import RoleBadge from '../../components/common/RoleBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';

// Reusable user form
import UserForm from '../../components/users/UserForm';

// Keep this outside the component to prevent unnecessary form resets.
const SUPER_ADMIN_USER_ROLES = [
  'CENTER_ADMIN',
  'SUPER_MANAGER',
];

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

const cardClass =
  'rounded-xl border border-slate-200 bg-white shadow-sm ' +
  'dark:border-slate-700 dark:bg-slate-900';

const fieldClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 ' +
  'text-sm text-slate-900 outline-none ' +
  'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

export default function UsersPage() {
  // ==========================================
  // DATA STATE
  // ==========================================

  const [users, setUsers] = useState([]);
  const [centers, setCenters] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ==========================================
  // SEARCH & PAGINATION
  // ==========================================

  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [totalPages, setTotalPages] = useState(1);

  // Number of users matching the current search.
  const [totalItems, setTotalItems] = useState(0);

  // Number of all users, regardless of search.
  const [totalUsers, setTotalUsers] = useState(0);

  const [search, setSearch] = useState('');

  // ==========================================
  // MODAL STATE
  // ==========================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // ==========================================
  // ERROR STATE
  // ==========================================

  const [error, setError] = useState('');

  // ==========================================
  // FETCH USERS
  // ==========================================

  useEffect(() => {
    fetchUsers();
  }, [page, search, itemsPerPage]);

  // ==========================================
  // FETCH CENTERS
  // ==========================================

  useEffect(() => {
    fetchCenters();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      // Fetch the requested page using the selected page size.
      const data = await superAdminService.getUsers(
        page,
        itemsPerPage,
        search
      );

      setUsers(data.users || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.total || 0);

      // When searching, also obtain the overall user count
      // without the search filter.
      if (search.trim()) {
        const allUsersData = await superAdminService.getUsers(
          1,
          1,
          ''
        );

        setTotalUsers(allUsersData.total || 0);
      } else {
        // Without a search, the returned total is the overall count.
        setTotalUsers(data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FETCH CENTERS
  // ==========================================

  const fetchCenters = async () => {
    try {
      const data = await superAdminService.getCenters();
      setCenters(data || []);
    } catch (err) {
      console.error('Failed to load centers:', err);
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  // ==========================================
  // ROWS PER PAGE
  // ==========================================

  const handlePageSizeChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setPage(1);
  };

  // ==========================================
  // OPEN MODAL
  // ==========================================

  const handleOpenModal = (user = null) => {
    setError('');

    if (user) {
      setEditingUser(user);
    } else {
      setEditingUser(null);
    }

    setIsModalOpen(true);
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setError('');
  };

  // ==========================================
  // SAVE USER
  // ==========================================

  const handleSubmit = async (formData) => {
    try {
      setSaving(true);
      setError('');

      const payload = {
        fullName: formData.fullName,
        username: formData.username,
        email: formData.email,
        role: formData.role,

        centerId:
          formData.role === 'CENTER_ADMIN'
            ? formData.centerId || null
            : null,

        // Include a password only when one was entered.
        ...(formData.password
          ? { password: formData.password }
          : {}),
      };

      // EDIT USER
      if (editingUser) {
        await superAdminService.updateUser(
          editingUser.id,
          payload
        );
      }

      // CREATE USER
      else {
        if (!formData.password) {
          setError(
            'Password is required for creating a new user.'
          );
          return;
        }

        await superAdminService.createUser({
          ...payload,
          password: formData.password,
        });
      }

      handleCloseModal();

      // Refresh users and counts after a successful save.
      await fetchUsers();
    } catch (err) {
      console.error('Failed to save user:', err);

      setError(
        err.response?.data?.message ||
          'Failed to save user.'
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE USER
  // ==========================================

  const handleToggleStatus = async (user) => {
    try {
      await superAdminService.toggleUserStatus(
        user.id,
        !user.isActive
      );

      await fetchUsers();
    } catch (err) {
      console.error(
        'Failed to toggle user status:',
        err
      );
    }
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns = [
    {
      key: 'fullName',
      label: 'Full Name',
      className:
        'font-medium text-slate-900 dark:text-slate-100',
    },
    {
      key: 'username',
      label: 'Username',
      className:
        'font-medium text-slate-900 dark:text-slate-100',
    },
    {
      key: 'email',
      label: 'Email Address',
    },
    {
      key: 'role',
      label: 'Role',
      render: (user) => (
        <RoleBadge role={user.role} />
      ),
    },
    {
      key: 'center',
      label: 'Assigned Center',
      render: (user) =>
        user.center?.name ? (
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {user.center.name}
          </span>
        ) : (
          <span className="italic text-slate-400 dark:text-slate-500">
            Global / Unassigned
          </span>
        ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (user) => (
        <StatusBadge isActive={user.isActive} />
      ),
    },
  ];

  // ==========================================
  // TABLE ACTIONS
  // ==========================================

  const renderActions = (user) => (
    <div className="flex justify-end gap-4 whitespace-nowrap">
      <button
        type="button"
        onClick={() => handleOpenModal(user)}
        className="font-medium text-blue-600 hover:underline dark:text-blue-400"
      >
        Edit
      </button>

      <button
        type="button"
        onClick={() => handleToggleStatus(user)}
        className={
          user.isActive
            ? 'font-medium text-red-600 hover:underline dark:text-red-400'
            : 'font-medium text-green-600 hover:underline dark:text-green-400'
        }
      >
        {user.isActive ? 'Deactivate' : 'Activate'}
      </button>
    </div>
  );

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* PAGE HEADER */}

      <PageHeader
        title="System Users"
        description="Manage user accounts, system roles, and center assignments."
        actionLabel="+ Add New User"
        onAction={() => handleOpenModal()}
      />

      {/* USER SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* TOTAL USERS */}

        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <Users className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Users
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {loading ? '—' : totalUsers}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All system user accounts
            </p>
          </div>
        </div>

        {/* MATCHING USERS */}

        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <Search className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Matching Users
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {loading ? '—' : totalItems}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {search.trim()
                ? 'Users matching your search'
                : 'All users matching current filters'}
            </p>
          </div>
        </div>
      </div>

      {/* SEARCH */}

      <div className={`${cardClass} p-4`}>
        <div className="w-full max-w-md">
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name, username or email..."
          />
        </div>
      </div>

      {/* USERS TABLE */}


{/* USERS TABLE */}

<div className={`${cardClass} overflow-hidden`}>
  {/* TABLE TOP BAR */}
  <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end">
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      <label
        htmlFor="users-page-size"
        className="text-sm text-slate-600 dark:text-slate-300"
      >
        Rows per page
      </label>

      <select
        id="users-page-size"
        value={itemsPerPage}
        onChange={handlePageSizeChange}
        className={fieldClass}
      >
        {PAGE_SIZE_OPTIONS.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </div>
  </div>

  {/* TABLE CONTENT */}
  {loading ? (
    <LoadingState message="Loading system users..." />
  ) : users.length === 0 ? (
    <EmptyState message="No users found." />
  ) : (
    <DataTable
      columns={columns}
      data={users}
      getRowKey={(user) => user.id}
      renderActions={renderActions}
    />
  )}

  {/* PAGINATION AT BOTTOM */}
  {!loading && totalItems > 0 && (
    <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-slate-500 dark:text-slate-400">
        Showing{' '}
        {Math.min((page - 1) * itemsPerPage + 1, totalItems)}
        {'–'}
        {Math.min(page * itemsPerPage, totalItems)}
        {' of '}
        {totalItems} users
      </span>

      <div className="min-w-0">
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setPage}
        />
      </div>
    </div>
  )}
</div>


      {/* CREATE / EDIT USER MODAL */}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingUser
            ? 'Edit User'
            : 'Create System User'
        }
        size="md"
      >
        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {/* USER FORM */}

        <UserForm
          initialData={editingUser || {}}
          roles={SUPER_ADMIN_USER_ROLES}
          centers={centers}
          showCenterField={true}
          showOrganizationField={false}
          organizationRequired={false}
          disableRole={false}
          submitLabel={
            editingUser
              ? 'Save Changes'
              : 'Create User'
          }
          loading={saving}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
}