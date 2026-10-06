
import React, { useEffect, useState } from 'react';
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

// Keep this outside the component.
// This prevents UserForm from receiving a new array reference
// on every render and unnecessarily resetting its form state.
const SUPER_ADMIN_USER_ROLES = [
  'CENTER_ADMIN',
  'SUPER_MANAGER',
];

const USERS_PER_PAGE = 5;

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
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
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
  }, [page, search]);

  // ==========================================
  // FETCH CENTERS
  // ==========================================

  useEffect(() => {
    fetchCenters();
  }, []);

  // ==========================================
  // FETCH USERS
  // ==========================================

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const data = await superAdminService.getUsers(
        page,
        USERS_PER_PAGE,
        search
      );

      setUsers(data.users || []);

      // Backend returns:
      // {
      //   users,
      //   total,
      //   page,
      //   totalPages
      // }
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.total || 0);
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

    // When search changes, go back to first page.
    setPage(1);
  };

  // ==========================================
  // OPEN MODAL
  // ==========================================

  const handleOpenModal = (user = null) => {
    setError('');

    if (user) {
      // ========================================
      // EDIT EXISTING USER
      // ========================================

      setEditingUser(user);

      /*
       * UserForm receives the existing user.
       *
       * For CENTER_ADMIN:
       *   centerId = user's assigned center
       *
       * For SUPER_MANAGER:
       *   centerId = ''
       *
       * UserForm will therefore show/hide the
       * center field based on the selected role.
       */
    } else {
      // ========================================
      // CREATE NEW USER
      // ========================================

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

      /*
       * IMPORTANT ROLE LOGIC
       *
       * CENTER_ADMIN:
       *   receives selected centerId
       *
       * SUPER_MANAGER:
       *   is global, therefore centerId = null
       */

      const payload = {
        fullName: formData.fullName,
        username: formData.username,
        email: formData.email,
        role: formData.role,

        centerId:
          formData.role === 'CENTER_ADMIN'
            ? formData.centerId || null
            : null,
      };

      // ========================================
      // EDIT USER
      // ========================================

      if (editingUser) {
        await superAdminService.updateUser(
          editingUser.id,
          payload
        );
      }

      // ========================================
      // CREATE USER
      // ========================================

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

      // Close modal after successful save.
      handleCloseModal();

      // Reload current page.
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
      className: 'font-medium text-gray-900',
    },

    {
      key: 'username',
      label: 'Username',
      className: 'font-medium text-gray-900',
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
          <span className="font-medium text-gray-900">
            {user.center.name}
          </span>
        ) : (
          <span className="italic text-gray-400">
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
    <div className="flex justify-end gap-4">
      <button
        type="button"
        onClick={() => handleOpenModal(user)}
        className="text-blue-600 font-medium hover:underline"
      >
        Edit
      </button>

      <button
        type="button"
        onClick={() => handleToggleStatus(user)}
        className={
          user.isActive
            ? 'text-red-600 font-medium hover:underline'
            : 'text-green-600 font-medium hover:underline'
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
    <div className="p-4 sm:p-6 space-y-6">

      {/* ======================================
          PAGE HEADER
      ======================================= */}

      <PageHeader
        title="System Users"
        description="Manage user accounts, system roles, and center assignments."
        actionLabel="+ Add New User"
        onAction={() => handleOpenModal()}
      />

      {/* ======================================
          SEARCH
      ======================================= */}

      <div className="bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full max-w-md">
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name, username or email..."
          />
        </div>
      </div>

      {/* ======================================
          USERS TABLE
      ======================================= */}

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">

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

        {/* ====================================
            PAGINATION
        ===================================== */}

        {!loading && users.length > 0 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={USERS_PER_PAGE}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* ======================================
          CREATE / EDIT USER MODAL
      ======================================= */}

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
        {/* ====================================
            ERROR MESSAGE
        ===================================== */}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
            {error}
          </div>
        )}

        {/* ====================================
            USER FORM
        ===================================== */}

        <UserForm
          initialData={editingUser || {}}

          /*
           * SUPER_ADMIN can create/edit only:
           * - CENTER_ADMIN
           * - SUPER_MANAGER
           */
          roles={SUPER_ADMIN_USER_ROLES}

          centers={centers}

          /*
           * Center field is available to this form,
           * but UserForm should display it only when
           * the selected role is CENTER_ADMIN.
           */
          showCenterField={true}

          /*
           * SUPER_ADMIN does not assign organizations
           * to these two roles.
           */
          showOrganizationField={false}

          /*
           * Not relevant because organization field
           * is hidden.
           */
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
