
import React, { useState, useEffect } from 'react';
import { Layers3, Search } from 'lucide-react';

import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import GlobalServiceTable from '../../components/services/GlobalServiceTable';
import GlobalServiceForm from '../../components/services/GlobalServiceForm';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

const cardClass =
  'rounded-xl border border-slate-200 bg-white shadow-sm ' +
  'dark:border-slate-700 dark:bg-slate-900';

const fieldClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 ' +
  'text-sm text-slate-900 outline-none ' +
  'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

export default function GlobalServicesPage() {
  const [globalServices, setGlobalServices] = useState([]);
  const [globalOrgs, setGlobalOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search and pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Form
  const [formData, setFormData] = useState({
    globalOrganizationId: '',
    name: '',
    code: '',
  });

  const [error, setError] = useState('');

  // Fetch services and organizations
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [servicesData, orgsData] = await Promise.all([
        superAdminService.getGlobalServices(),
        superAdminService.getGlobalOrgs(),
      ]);

      setGlobalServices(servicesData || []);
      setGlobalOrgs(orgsData || []);
    } catch (err) {
      console.error('Failed to load global taxonomy data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Search by service name, code, or parent organization
  const filteredServices = globalServices.filter((service) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) return true;

    const nameMatch = service.name?.toLowerCase().includes(query);
    const codeMatch = service.code?.toLowerCase().includes(query);

    const organizationMatch =
      service.globalOrganization?.name?.toLowerCase().includes(query);

    return nameMatch || codeMatch || organizationMatch;
  });

  // Pagination calculations
  const totalPages =
    Math.ceil(filteredServices.length / itemsPerPage) || 1;

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedServices = filteredServices.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const startItem =
    filteredServices.length === 0 ? 0 : startIndex + 1;

  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredServices.length
  );

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  // Open create or edit modal
  const handleOpenModal = (service = null) => {
    setError('');

    if (service) {
      setEditingService(service);

      setFormData({
        globalOrganizationId: service.globalOrganizationId || '',
        name: service.name,
        code: service.code,
      });
    } else {
      setEditingService(null);

      setFormData({
        globalOrganizationId: globalOrgs[0]?.id || '',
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

  // Create or update service
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.globalOrganizationId) {
      setError('Please select a parent Global Organization.');
      return;
    }

    try {
      if (editingService) {
        await superAdminService.updateGlobalService(
          editingService.id,
          formData
        );
      } else {
        await superAdminService.createGlobalService(formData);
      }

      handleCloseModal();
      await fetchInitialData();
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to save Global Service.'
      );
    }
  };

  // Delete service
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

      if (currentPage > 1 && paginatedServices.length === 1) {
        setCurrentPage((prev) => prev - 1);
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to delete Global Service.'
      );
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
            Global Services
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Master canonical service definitions linked to global
            organizations.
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

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <Layers3 className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Services
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {loading ? '—' : globalServices.length}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All configured global services
            </p>
          </div>
        </div>

        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <Search className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Matching Services
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {loading ? '—' : filteredServices.length}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {searchQuery.trim()
                ? 'Services matching your search'
                : 'All services matching current filters'}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className={`${cardClass} p-4`}>
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by service, code, or parent organization..."
          />
        </div>
      </div>

      {/* Services table */}
      <div className={`${cardClass} overflow-hidden`}>
        {/* Rows per page */}
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <label
              htmlFor="global-services-page-size"
              className="text-sm text-slate-600 dark:text-slate-300"
            >
              Rows per page
            </label>

            <select
              id="global-services-page-size"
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

        {loading ? (
          <LoadingState message="Loading global services..." />
        ) : (
          <GlobalServiceTable
            services={paginatedServices}
            onEdit={handleOpenModal}
            onDelete={handleDelete}
          />
        )}

        {/* Pagination */}
        {!loading && filteredServices.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Showing {startItem}–{endItem} of {filteredServices.length}{' '}
              services
            </span>

            <div className="min-w-0">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredServices.length}
                itemsPerPage={itemsPerPage}
                itemLabel="services"
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        )}
      </div>

      {/* Create / edit modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingService ? 'Edit Global Service' : 'New Global Service'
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
