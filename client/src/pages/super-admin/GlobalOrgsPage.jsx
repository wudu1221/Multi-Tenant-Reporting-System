import React, { useState, useEffect } from 'react';

import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import GlobalOrganizationForm from '../../components/organizations/GlobalOrganizationForm';
import GlobalOrganizationTable from '../../components/organizations/GlobalOrganizationTable';

export default function GlobalOrgsPage() {
  const [globalOrgs, setGlobalOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);

  // Form
  const [formData, setFormData] = useState({
    name: '',
    code: '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchGlobalOrgs();
  }, []);

  // ==========================================
  // FETCH GLOBAL ORGANIZATIONS
  // ==========================================

  const fetchGlobalOrgs = async () => {
    try {
      setLoading(true);

      const data = await superAdminService.getGlobalOrgs();

      setGlobalOrgs(data);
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
  // SEARCH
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
  // PAGINATION
  // ==========================================

  const totalPages =
    Math.ceil(filteredOrgs.length / itemsPerPage) || 1;

  const startIndex =
    (currentPage - 1) * itemsPerPage;

  const paginatedOrgs = filteredOrgs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);

    // Always return to page 1 after searching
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
        await superAdminService.createGlobalOrg(
          formData
        );
      }

      handleCloseModal();

      await fetchGlobalOrgs();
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

      await fetchGlobalOrgs();

      // If deleting the last item on a page,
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
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Global Organizations
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-gray-500">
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
          SEARCH
      ====================================== */}

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="w-full sm:max-w-md">

          <SearchBox
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by name or code..."
          />

        </div>
      </div>

      {/* ======================================
          TABLE
      ====================================== */}

      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">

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
            PAGINATION
        ==================================== */}

        {!loading && filteredOrgs.length > 0 && (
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