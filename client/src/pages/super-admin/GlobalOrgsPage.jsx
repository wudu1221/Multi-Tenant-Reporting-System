
import React, { useState, useEffect } from 'react';
import { Building2, Search } from 'lucide-react';

import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import GlobalOrganizationForm from '../../components/organizations/GlobalOrganizationForm';
import GlobalOrganizationTable from '../../components/organizations/GlobalOrganizationTable';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

const cardClass =
  'rounded-xl border border-slate-200 bg-white shadow-sm ' +
  'dark:border-slate-700 dark:bg-slate-900';

const fieldClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 ' +
  'text-sm text-slate-900 outline-none ' +
  'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

export default function GlobalOrgsPage() {
  // ==========================================
  // DATA STATE
  // ==========================================

  const [globalOrgs, setGlobalOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // SEARCH
  // ==========================================

  const [searchQuery, setSearchQuery] = useState('');

  // ==========================================
  // PAGINATION
  // ==========================================

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // ==========================================
  // MODAL
  // ==========================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);

  // ==========================================
  // FORM
  // ==========================================

  const [formData, setFormData] = useState({
    name: '',
    code: '',
  });

  const [error, setError] = useState('');

  // ==========================================
  // FETCH GLOBAL ORGANIZATIONS
  // ==========================================

  useEffect(() => {
    fetchGlobalOrgs();
  }, []);

  const fetchGlobalOrgs = async () => {
    try {
      setLoading(true);

      const data = await superAdminService.getGlobalOrgs();

      setGlobalOrgs(data || []);
    } catch (err) {
      console.error(
        'Failed to load global organizations:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SEARCH / FILTER
  // ==========================================

  const filteredOrgs = globalOrgs.filter((org) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) {
      return true;
    }

    const nameMatch = org.name
      ?.toLowerCase()
      .includes(query);

    const codeMatch = org.code
      ?.toLowerCase()
      .includes(query);

    return nameMatch || codeMatch;
  });

  // ==========================================
  // PAGINATION CALCULATIONS
  // ==========================================

  const totalPages =
    Math.ceil(filteredOrgs.length / itemsPerPage) || 1;

  const startIndex =
    (currentPage - 1) * itemsPerPage;

  const paginatedOrgs = filteredOrgs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const startItem =
    filteredOrgs.length === 0 ? 0 : startIndex + 1;

  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredOrgs.length
  );

  // ==========================================
  // SEARCH HANDLER
  // ==========================================

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  // ==========================================
  // ROWS PER PAGE
  // ==========================================

  const handlePageSizeChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // ==========================================
  // MODAL
  // ==========================================

  const handleOpenModal = (org = null) => {
    setError('');

    if (org) {
      setEditingOrg(org);

      setFormData({
        name: org.name,
        code: org.code,
      });
    } else {
      setEditingOrg(null);

      setFormData({
        name: '',
        code: '',
      });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingOrg(null);

    setFormData({
      name: '',
      code: '',
    });

    setError('');
  };

  // ==========================================
  // CREATE / UPDATE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    try {
      if (editingOrg) {
        await superAdminService.updateGlobalOrg(
          editingOrg.id,
          formData
        );
      } else {
        await superAdminService.createGlobalOrg(formData);
      }

      handleCloseModal();

      await fetchGlobalOrgs();

      // Return to page 1 after saving so newly created
      // organizations are easy to find.
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to save Global Organization.'
      );
    }
  };

  // ==========================================
  // DELETE
  // ==========================================

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure? This may affect local organization mappings.'
      )
    ) {
      return;
    }

    try {
      await superAdminService.deleteGlobalOrg(id);

      // Update local state after a successful deletion.
      const remainingOrgs = globalOrgs.filter(
        (org) => org.id !== id
      );

      setGlobalOrgs(remainingOrgs);

      // Calculate the last available page after deletion.
      const remainingFilteredCount = remainingOrgs.filter(
        (org) => {
          const query = searchQuery.toLowerCase().trim();

          if (!query) {
            return true;
          }

          return (
            org.name?.toLowerCase().includes(query) ||
            org.code?.toLowerCase().includes(query)
          );
        }
      ).length;

      const lastPage = Math.max(
        1,
        Math.ceil(remainingFilteredCount / itemsPerPage)
      );

      if (currentPage > lastPage) {
        setCurrentPage(lastPage);
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to delete Global Organization.'
      );
    }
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
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
            Global Organizations
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Master taxonomy identities for cross-center
            aggregation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-auto"
        >
          + Add Global Organization
        </button>
      </div>

      {/* ======================================
          ORGANIZATION SUMMARY CARDS
      ====================================== */}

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
              {loading ? '—' : globalOrgs.length}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All configured global organizations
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
                : 'All organizations matching current filters'}
            </p>
          </div>
        </div>
      </div>

      {/* ======================================
          SEARCH
      ====================================== */}

      <div className={`${cardClass} p-4`}>
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by name or code..."
          />
        </div>
      </div>

      {/* ======================================
          ORGANIZATIONS TABLE
      ====================================== */}

      <div className={`${cardClass} overflow-hidden`}>
        {/* TABLE TOP BAR */}

        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <label
              htmlFor="global-orgs-page-size"
              className="text-sm text-slate-600 dark:text-slate-300"
            >
              Rows per page
            </label>

            <select
              id="global-orgs-page-size"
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
          <LoadingState
            message="Loading global organizations..."
          />
        ) : (
          <GlobalOrganizationTable
            organizations={paginatedOrgs}
            onEdit={handleOpenModal}
            onDelete={handleDelete}
          />
        )}

        {/* ====================================
            PAGINATION FOOTER
        ==================================== */}

        {!loading && filteredOrgs.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Showing {startItem}–{endItem} of{' '}
              {filteredOrgs.length} organizations
            </span>

            <div className="min-w-0">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredOrgs.length}
                itemsPerPage={itemsPerPage}
                itemLabel="organizations"
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        )}
      </div>

      {/* ======================================
          CREATE / EDIT MODAL
      ====================================== */}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingOrg
            ? 'Edit Global Organization'
            : 'New Global Organization'
        }
        size="md"
      >
        <GlobalOrganizationForm
          formData={formData}
          setFormData={setFormData}
          error={error}
          editingOrg={editingOrg}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
}