
import React, { useEffect, useMemo, useState } from 'react';
import { Building2, Search } from 'lucide-react';

import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import CenterForm from '../../components/centers/CenterForm';
import CenterTable from '../../components/centers/CenterTable';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

const cardClass =
  'rounded-xl border border-slate-200 bg-white shadow-sm ' +
  'dark:border-slate-700 dark:bg-slate-900';

const fieldClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 ' +
  'text-sm text-slate-900 outline-none ' +
  'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

export default function CentersPage() {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search and pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState(null);

  // Form
  const [formData, setFormData] = useState({
    name: '',
    code: '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchCenters();
  }, []);

  // Reset pagination when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const fetchCenters = async () => {
    try {
      setLoading(true);

      const data = await superAdminService.getCenters();

      setCenters(data || []);
    } catch (err) {
      console.error('Failed to load centers:', err);
    } finally {
      setLoading(false);
    }
  };

  // Open create/edit modal
  const handleOpenModal = (center = null) => {
    setError('');

    if (center) {
      setEditingCenter(center);

      setFormData({
        name: center.name,
        code: center.code,
      });
    } else {
      setEditingCenter(null);

      setFormData({
        name: '',
        code: '',
      });
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCenter(null);

    setFormData({
      name: '',
      code: '',
    });

    setError('');
  };

  // Create/update center
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.code.trim()) {
      setError('Please provide both center name and unique code.');
      return;
    }

    try {
      if (editingCenter) {
        await superAdminService.updateCenter(
          editingCenter.id,
          formData
        );
      } else {
        await superAdminService.createCenter(formData);
      }

      handleCloseModal();
      await fetchCenters();
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save center.'
      );
    }
  };

  // Toggle center active status
  const handleToggleStatus = async (center) => {
    try {
      await superAdminService.toggleCenterStatus(
        center.id,
        !center.isActive
      );

      await fetchCenters();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Search by center name or code
  const filteredCenters = useMemo(() => {
    const term = searchQuery.toLowerCase().trim();

    if (!term) {
      return centers;
    }

    return centers.filter(
      (center) =>
        center.name?.toLowerCase().includes(term) ||
        center.code?.toLowerCase().includes(term)
    );
  }, [centers, searchQuery]);

  // Pagination calculations
  const totalPages =
    Math.ceil(filteredCenters.length / itemsPerPage) || 1;

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedCenters = useMemo(() => {
    return filteredCenters.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [filteredCenters, startIndex, itemsPerPage]);

  const startItem =
    filteredCenters.length === 0 ? 0 : startIndex + 1;

  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredCenters.length
  );

  const handlePageSizeChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 p-4 text-slate-900 transition-colors duration-200 dark:text-slate-100 sm:p-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
            Centers Management
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Manage operational centers across the system (Target: 11 Centers).
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-auto"
        >
          + Add New Center
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <Building2 className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Centers
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {loading ? '—' : centers.length}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All registered operational centers
            </p>
          </div>
        </div>

        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <Search className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Matching Centers
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {loading ? '—' : filteredCenters.length}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {searchQuery.trim()
                ? 'Centers matching your search'
                : 'All centers matching current filters'}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className={`${cardClass} p-4`}>
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by center name or code..."
          />
        </div>
      </div>

      {/* Centers table */}
      <div className={`${cardClass} overflow-hidden`}>
        {/* Rows per page */}
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <label
              htmlFor="centers-page-size"
              className="text-sm text-slate-600 dark:text-slate-300"
            >
              Rows per page
            </label>

            <select
              id="centers-page-size"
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
          <LoadingState message="Loading centers..." />
        ) : (
          <CenterTable
            centers={paginatedCenters}
            onEdit={handleOpenModal}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {/* Pagination */}
        {!loading && filteredCenters.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Showing {startItem}–{endItem} of {filteredCenters.length} centers
            </span>

            <div className="min-w-0">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredCenters.length}
                itemsPerPage={itemsPerPage}
                itemLabel="centers"
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        )}
      </div>

      {/* Create/edit modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingCenter ? 'Edit Center' : 'Create New Center'}
        size="md"
      >
        <CenterForm
          formData={formData}
          setFormData={setFormData}
          error={error}
          editingCenter={editingCenter}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
}
