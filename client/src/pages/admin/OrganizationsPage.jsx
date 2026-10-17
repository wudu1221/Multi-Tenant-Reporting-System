
import React, { useState, useEffect } from 'react';

import { Building2, Search } from 'lucide-react';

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

  // SEARCH & PAGINATION
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // MODAL
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrgId, setEditingOrgId] = useState(null);

  // FORM
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    globalOrganizationId: '',
  });

  const [error, setError] = useState('');

  // THEME-AWARE STYLES
  const cardClass =
    'rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-900';

  const headingClass =
    'text-xl font-bold text-gray-900 dark:text-white sm:text-2xl';

  const descriptionClass =
    'mt-1 text-sm text-gray-500 dark:text-slate-400';

  const selectClass =
    'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white';

  // INITIAL DATA
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [localOrgsData, globalOrgsData] = await Promise.all([
        centerAdminService.getOrganizations(),
        superAdminService.getGlobalOrgs(),
      ]);

      setOrgs(localOrgsData);
      setGlobalOrgs(globalOrgsData);
    } catch (err) {
      console.error('Failed to load organization data:', err);
    } finally {
      setLoading(false);
    }
  };

  // CREATE MODAL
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

  // EDIT MODAL
  const handleOpenEditModal = (org) => {
    setEditingOrgId(org.id);

    setFormData({
      name: org.name,
      code: org.code,
      globalOrganizationId: org.globalOrganizationId || '',
    });

    setError('');
    setIsModalOpen(true);
  };

  // CLOSE MODAL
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

  // GLOBAL ORGANIZATION SELECT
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

  // TOGGLE ORGANIZATION STATUS
  const handleToggleStatus = async (orgId, currentStatus) => {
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

  // TOGGLE FINANCIAL REPORTING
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
                moneyReportingEnabled: !currentStatus,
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

  // DELETE ORGANIZATION
  const handleDeleteOrg = async (orgId) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this organization?'
      )
    ) {
      return;
    }

    try {
      await centerAdminService.deleteOrganization(orgId);

      setOrgs((prev) => prev.filter((o) => o.id !== orgId));
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to delete organization.'
      );
    }
  };

  // CREATE / UPDATE ORGANIZATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    const payload = {
      ...formData,
      globalOrganizationId: formData.globalOrganizationId || null,
    };

    try {
      if (editingOrgId) {
        await centerAdminService.updateOrganization(
          editingOrgId,
          payload
        );
      } else {
        await centerAdminService.createOrganization(payload);
      }

      handleCloseModal();

      await fetchInitialData();

      // Show the first page after creating or updating.
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${
            editingOrgId ? 'update' : 'create'
          } organization.`
      );
    }
  };

  // SEARCH
  const filteredOrgs = orgs.filter((org) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) {
      return true;
    }

    const nameMatch = org.name?.toLowerCase().includes(query);
    const codeMatch = org.code?.toLowerCase().includes(query);

    const globalMatch = org.globalOrganization?.name
      ?.toLowerCase()
      .includes(query);

    return nameMatch || codeMatch || globalMatch;
  });

  // PAGINATION
  const totalPages = Math.ceil(
    filteredOrgs.length / itemsPerPage
  ) || 1;

  // Keep the current page valid when filtering or deleting.
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * itemsPerPage;

  const paginatedOrgs = filteredOrgs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // SEARCH HANDLER
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  // ROWS-PER-PAGE HANDLER
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // UI
  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={headingClass}>
            Local Organizations
          </h1>

          <p className={descriptionClass}>
            Organizations operating in this center.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950 sm:w-auto"
        >
          + Add Local Organization
        </button>
      </div>

{/* ORGANIZATION SUMMARY CARDS */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
  {/* TOTAL ORGANIZATIONS */}
  <div className={`${cardClass} flex items-center gap-4 p-5`}>
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
      <Building2 className="h-6 w-6" />
    </div>

    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Total Organizations
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
        {loading ? '—' : orgs.length}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        All local organizations in this center
      </p>
    </div>
  </div>

  {/* MATCHING ORGANIZATIONS */}
  <div className={`${cardClass} flex items-center gap-4 p-5`}>
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
      <Search className="h-6 w-6" />
    </div>

    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Matching Organizations
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
        {loading ? '—' : filteredOrgs.length}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {searchQuery.trim()
          ? 'Organizations matching your search'
          : 'Currently matching all organizations'}
      </p>
    </div>
  </div>
</div>

      {/* SEARCH */}
      <div className={cardClass}>
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by name, code, or global organization..."
          />
        </div>
      </div>

      {/* ORGANIZATION TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {/* TABLE HEADER / COUNT / ROWS PER PAGE */}
        <div className="flex flex-col gap-4 border-b border-gray-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Organization List
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              {loading
                ? 'Loading organization records...'
                : filteredOrgs.length === 0
                  ? 'Showing 0 of 0 matching organizations'
                  : `Showing ${startIndex + 1}–${Math.min(
                      startIndex + paginatedOrgs.length,
                      filteredOrgs.length
                    )} of ${filteredOrgs.length} matching organizations`}
            </p>
          </div>

          {!loading && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="organization-rows-per-page"
                className="whitespace-nowrap text-sm text-gray-600 dark:text-slate-300"
              >
                Rows per page:
              </label>

              <select
                id="organization-rows-per-page"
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

        {loading ? (
          <LoadingState message="Loading organizations..." />
        ) : (
          <LocalOrganizationTable
            organizations={paginatedOrgs}
            onToggleStatus={handleToggleStatus}
            onToggleFinancials={handleToggleFinancials}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteOrg}
          />
        )}

        {/* PAGINATION */}
        {!loading && filteredOrgs.length > 0 && (
          <Pagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            totalItems={filteredOrgs.length}
            itemsPerPage={itemsPerPage}
            itemLabel="organizations"
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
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
