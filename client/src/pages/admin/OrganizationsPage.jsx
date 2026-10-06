import React, { useState, useEffect } from 'react';

import { centerAdminService } from '../../services/centerAdminService';
import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import LocalOrganizationTable from '../../components/organizations/LocalOrganizationTable';
import LocalOrganizationForm from '../../components/organizations/LocalOrganizationForm';

export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState([]);
  const [globalOrgs, setGlobalOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // SEARCH & PAGINATION
  // ==========================================

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 8;

  // ==========================================
  // MODAL
  // ==========================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrgId, setEditingOrgId] = useState(null);

  // ==========================================
  // FORM
  // ==========================================

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    globalOrganizationId: '',
  });

  const [error, setError] = useState('');

  // ==========================================
  // INITIAL DATA
  // ==========================================

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [
        localOrgsData,
        globalOrgsData,
      ] = await Promise.all([
        centerAdminService.getOrganizations(),
        superAdminService.getGlobalOrgs(),
      ]);

      setOrgs(localOrgsData);
      setGlobalOrgs(globalOrgsData);
    } catch (err) {
      console.error(
        'Failed to load organization data:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // CREATE MODAL
  // ==========================================

  const handleOpenCreateModal = () => {
    setEditingOrgId(null);

    setFormData({
      name: '',
      code: '',
      globalOrganizationId: '',
    });

    setError('');
    setIsModalOpen(true);
  };

  // ==========================================
  // EDIT MODAL
  // ==========================================

  const handleOpenEditModal = (org) => {
    setEditingOrgId(org.id);

    setFormData({
      name: org.name,
      code: org.code,
      globalOrganizationId:
        org.globalOrganizationId || '',
    });

    setError('');
    setIsModalOpen(true);
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const handleCloseModal = () => {
    setIsModalOpen(false);

    setEditingOrgId(null);

    setFormData({
      name: '',
      code: '',
      globalOrganizationId: '',
    });

    setError('');
  };

  // ==========================================
  // GLOBAL ORGANIZATION SELECT
  // ==========================================

  const handleGlobalSelect = (e) => {
    const selectedId = e.target.value;

    if (!selectedId) {
      setFormData((prev) => ({
        ...prev,
        globalOrganizationId: '',
      }));

      return;
    }

    const selectedGlobal = globalOrgs.find(
      (g) => g.id === selectedId
    );

    if (selectedGlobal) {
      setFormData({
        name: selectedGlobal.name,
        code: selectedGlobal.code,
        globalOrganizationId: selectedGlobal.id,
      });
    }
  };

  // ==========================================
  // TOGGLE ORGANIZATION STATUS
  // ==========================================

  const handleToggleStatus = async (
    orgId,
    currentStatus
  ) => {
    try {
      await centerAdminService.toggleOrganizationStatus(
        orgId,
        !currentStatus
      );

      setOrgs((prev) =>
        prev.map((o) =>
          o.id === orgId
            ? {
                ...o,
                isActive: !currentStatus,
              }
            : o
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to update organization status.'
      );
    }
  };

  // ==========================================
  // TOGGLE FINANCIAL REPORTING
  // ==========================================

  const handleToggleFinancials = async (
    orgId,
    currentStatus
  ) => {
    try {
      await centerAdminService.toggleFinancialReporting(
        orgId,
        !currentStatus
      );

      setOrgs((prev) =>
        prev.map((o) =>
          o.id === orgId
            ? {
                ...o,
                moneyReportingEnabled:
                  !currentStatus,
              }
            : o
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to update financial configuration.'
      );
    }
  };

  // ==========================================
  // DELETE ORGANIZATION
  // ==========================================

  const handleDeleteOrg = async (orgId) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this organization?'
      )
    ) {
      return;
    }

    try {
      await centerAdminService.deleteOrganization(
        orgId
      );

      setOrgs((prev) =>
        prev.filter((o) => o.id !== orgId)
      );

      // If this was the last item on the current page,
      // move back one page.
      if (
        currentPage > 1 &&
        paginatedOrgs.length === 1
      ) {
        setCurrentPage((prev) => prev - 1);
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to delete organization.'
      );
    }
  };

  // ==========================================
  // CREATE / UPDATE ORGANIZATION
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    const payload = {
      ...formData,
      globalOrganizationId:
        formData.globalOrganizationId || null,
    };

    try {
      if (editingOrgId) {
        await centerAdminService.updateOrganization(
          editingOrgId,
          payload
        );
      } else {
        await centerAdminService.createOrganization(
          payload
        );
      }

      handleCloseModal();

      await fetchInitialData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${
            editingOrgId ? 'update' : 'create'
          } organization.`
      );
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredOrgs = orgs.filter((org) => {
    const query = searchQuery
      .toLowerCase()
      .trim();

    if (!query) {
      return true;
    }

    const nameMatch = org.name
      ?.toLowerCase()
      .includes(query);

    const codeMatch = org.code
      ?.toLowerCase()
      .includes(query);

    const globalMatch =
      org.globalOrganization?.name
        ?.toLowerCase()
        .includes(query);

    return (
      nameMatch ||
      codeMatch ||
      globalMatch
    );
  });

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages =
    Math.ceil(
      filteredOrgs.length / itemsPerPage
    ) || 1;

  const startIndex =
    (currentPage - 1) * itemsPerPage;

  const paginatedOrgs = filteredOrgs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);

    // Return to first page after searching
    setCurrentPage(1);
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Local Organizations
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Organizations operating in this center.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-auto"
        >
          + Add Local Organization
        </button>

      </div>

      {/* ======================================
          SEARCH
      ====================================== */}

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="w-full sm:max-w-md">

          <SearchBox
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by name, code, or global organization..."
          />

        </div>
      </div>

      {/* ======================================
          ORGANIZATION TABLE
      ====================================== */}

      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">

        {loading ? (
          <LoadingState
            message="Loading organizations..."
          />
        ) : (
          <LocalOrganizationTable
            organizations={paginatedOrgs}
            onToggleStatus={handleToggleStatus}
            onToggleFinancials={
              handleToggleFinancials
            }
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteOrg}
          />
        )}

        {/* ====================================
            PAGINATION
        ==================================== */}

        {!loading &&
          filteredOrgs.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredOrgs.length}
              itemsPerPage={itemsPerPage}
              itemLabel="organizations"
              onPageChange={setCurrentPage}
            />
          )}

      </div>

      {/* ======================================
          CREATE / EDIT MODAL
      ====================================== */}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingOrgId
            ? 'Edit Local Organization'
            : 'New Local Organization'
        }
        size="md"
      >

        <LocalOrganizationForm
          formData={formData}
          setFormData={setFormData}
          globalOrgs={globalOrgs}
          error={error}
          editingOrgId={editingOrgId}
          onGlobalSelect={handleGlobalSelect}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />

      </Modal>

    </div>
  );
}