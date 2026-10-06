import React, { useState, useEffect, useMemo } from 'react';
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

// Keep this outside the component so it does not cause
// UserForm to reset while typing.
const CENTER_USER_ROLES = ['STAFF', 'MANAGER'];

const USERS_PER_PAGE = 10;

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

  // ============================================================
  // MODAL
  // ============================================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);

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
        user.organization?.name
          ?.toLowerCase()
          .includes(searchTerm)
      );
    });
  }, [users, search]);

  // ============================================================
  // PAGINATION
  // ============================================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / USERS_PER_PAGE)
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (page - 1) * USERS_PER_PAGE;
    const endIndex = startIndex + USERS_PER_PAGE;

    return filteredUsers.slice(startIndex, endIndex);
  }, [filteredUsers, page]);

  // ============================================================
  // OPEN MODAL
  // ============================================================

  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingUser(user);
    } else {
      setEditingUser(null);
    }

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

      // Return to first page after creating/updating
      setPage(1);
    } catch (err) {
      // Important:
      // Re-throw the error so UserForm can display
      // the backend error message.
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
      render: (user) => (
        <RoleBadge role={user.role} />
      ),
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
      {/* ======================================================
          PAGE HEADER
      ======================================================= */}

      <PageHeader
        title="Center Staff Management"
        description="Manage local staff and managers assigned to this center."
        actionLabel="+ Add Center User"
        onAction={() => handleOpenModal()}
      />

      {/* ======================================================
          SEARCH
      ======================================================= */}

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="w-full max-w-md">
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name, username, email, role or organization..."
          />
        </div>
      </div>

      {/* ======================================================
          TABLE
      ======================================================= */}

      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        {loading ? (
          <LoadingState message="Loading staff..." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            message={
              search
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
                {/* Edit */}
                <button
                  type="button"
                  onClick={() => handleOpenModal(user)}
                  className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
                >
                  Edit
                </button>

                {/* Activate / Deactivate */}
                <button
                  type="button"
                  onClick={() => handleToggleStatus(user)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    user.isActive
                      ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                      : 'border border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                  }`}
                >
                  {user.isActive
                    ? 'Deactivate'
                    : 'Activate'}
                </button>
              </div>
            )}
          />
        )}

        {/* ====================================================
            PAGINATION
        ===================================================== */}

        {!loading && filteredUsers.length > 0 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filteredUsers.length}
            itemsPerPage={USERS_PER_PAGE}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* ======================================================
          USER MODAL
      ======================================================= */}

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
            editingUser
              ? 'Update User'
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