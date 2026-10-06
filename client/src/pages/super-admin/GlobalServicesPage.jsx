import React, { useState, useEffect } from 'react';

import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import GlobalServiceTable from '../../components/services/GlobalServiceTable';
import GlobalServiceForm from '../../components/services/GlobalServiceForm';

export default function GlobalServicesPage() {
  const [globalServices, setGlobalServices] = useState([]);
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
  const [editingService, setEditingService] =
    useState(null);

  // ==========================================
  // FORM
  // ==========================================

  const [formData, setFormData] = useState({
    globalOrganizationId: '',
    name: '',
    code: '',
  });

  const [error, setError] = useState('');

  // ==========================================
  // FETCH DATA
  // ==========================================

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [
        servicesData,
        orgsData,
      ] = await Promise.all([
        superAdminService.getGlobalServices(),
        superAdminService.getGlobalOrgs(),
      ]);

      setGlobalServices(servicesData || []);
      setGlobalOrgs(orgsData || []);
    } catch (err) {
      console.error(
        'Failed to load global taxonomy data:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredServices = globalServices.filter(
    (service) => {
      const query = searchQuery
        .toLowerCase()
        .trim();

      if (!query) {
        return true;
      }

      const nameMatch = service.name
        ?.toLowerCase()
        .includes(query);

      const codeMatch = service.code
        ?.toLowerCase()
        .includes(query);

      const organizationMatch =
        service.globalOrganization?.name
          ?.toLowerCase()
          .includes(query);

      return (
        nameMatch ||
        codeMatch ||
        organizationMatch
      );
    }
  );

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages =
    Math.ceil(
      filteredServices.length / itemsPerPage
    ) || 1;

  const startIndex =
    (currentPage - 1) * itemsPerPage;

  const paginatedServices =
    filteredServices.slice(
      startIndex,
      startIndex + itemsPerPage
    );

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);

    // Search always starts from page 1
    setCurrentPage(1);
  };

  // ==========================================
  // MODAL
  // ==========================================

  const handleOpenModal = (service = null) => {
    setError('');

    if (service) {
      setEditingService(service);

      setFormData({
        globalOrganizationId:
          service.globalOrganizationId || '',
        name: service.name,
        code: service.code,
      });
    } else {
      setEditingService(null);

      setFormData({
        globalOrganizationId:
          globalOrgs[0]?.id || '',
        name: '',
        code: '',
      });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);

    setEditingService(null);

    setFormData({
      globalOrganizationId: '',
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

    if (!formData.globalOrganizationId) {
      setError(
        'Please select a parent Global Organization.'
      );
      return;
    }

    try {
      if (editingService) {
        await superAdminService.updateGlobalService(
          editingService.id,
          formData
        );
      } else {
        await superAdminService.createGlobalService(
          formData
        );
      }

      handleCloseModal();

      await fetchInitialData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to save Global Service.'
      );
    }
  };

  // ==========================================
  // DELETE
  // ==========================================

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this global service?'
      )
    ) {
      return;
    }

    try {
      await superAdminService.deleteGlobalService(id);

      await fetchInitialData();

      if (
        currentPage > 1 &&
        paginatedServices.length === 1
      ) {
        setCurrentPage((prev) => prev - 1);
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to delete Global Service.'
      );
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Global Services
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Master canonical service definitions
            linked to global organizations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-auto"
        >
          + Add Global Service
        </button>
      </div>

      {/* Search */}
      <div className="rounded-lg border bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="w-full sm:max-w-md">
            <SearchBox
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by service, code, or parent organization..."
            />
          </div>

          <span className="text-sm font-medium text-gray-500">
            Total Services: {globalServices.length}
          </span>

        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">

        {loading ? (
          <LoadingState
            message="Loading global services..."
          />
        ) : (
          <GlobalServiceTable
            services={paginatedServices}
            onEdit={handleOpenModal}
            onDelete={handleDelete}
          />
        )}

        {!loading &&
          filteredServices.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredServices.length}
              itemsPerPage={itemsPerPage}
              itemLabel="services"
              onPageChange={setCurrentPage}
            />
          )}

      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingService
            ? 'Edit Global Service'
            : 'New Global Service'
        }
        size="md"
      >
        <GlobalServiceForm
          formData={formData}
          setFormData={setFormData}
          globalOrgs={globalOrgs}
          error={error}
          editingService={editingService}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>

    </div>
  );
}