
import React, { useEffect, useMemo, useState } from 'react';

import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import CenterForm from '../../components/centers/CenterForm';
import CenterTable from '../../components/centers/CenterTable';

export default function CentersPage() {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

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

      setCenters(data);
    } catch (err) {
      console.error('Failed to load centers:', err);
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // Modal
  // -----------------------------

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

  // -----------------------------
  // Create / Update
  // -----------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!formData.name.trim() || !formData.code.trim()) {
      setError(
        'Please provide both center name and unique code.'
      );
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

      fetchCenters();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to save center.'
      );
    }
  };

  // -----------------------------
  // Toggle Status
  // -----------------------------

  const handleToggleStatus = async (center) => {
    try {
      await superAdminService.toggleCenterStatus(
        center.id,
        !center.isActive
      );

      fetchCenters();
    } catch (err) {
      console.error(
        'Failed to update status:',
        err
      );
    }
  };

  // -----------------------------
  // Search
  // -----------------------------

  const filteredCenters = useMemo(() => {
    const term = searchQuery.toLowerCase().trim();

    if (!term) {
      return centers;
    }

    return centers.filter(
      (center) =>
        center.name
          ?.toLowerCase()
          .includes(term) ||
        center.code
          ?.toLowerCase()
          .includes(term)
    );
  }, [centers, searchQuery]);

  // -----------------------------
  // Pagination
  // -----------------------------

  const totalPages =
    Math.ceil(
      filteredCenters.length / itemsPerPage
    ) || 1;

  const paginatedCenters = useMemo(() => {
    const startIndex =
      (currentPage - 1) * itemsPerPage;

    return filteredCenters.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [
    filteredCenters,
    currentPage,
    itemsPerPage,
  ]);

  return (
    <div
      className="
        space-y-6
        p-4
        sm:p-6

        text-slate-900
        dark:text-slate-100

        transition-colors
        duration-200
      "
    >

      {/* =========================
          Header
      ========================== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Centers Management
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Manage operational centers across the
            system (Target: 11 Centers).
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

      {/* =========================
          Search / Summary
      ========================== */}
      <div
        className="
          flex
          flex-col
          gap-4
          rounded-lg
          border
          border-gray-200
          dark:border-slate-800
          bg-white
          dark:bg-slate-900
          p-4
          shadow-sm
          transition-colors
          duration-200
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={searchQuery}
            onChange={(e) =>
              setSearchQuery(e.target.value)
            }
            placeholder="Search by center name or code..."
          />
        </div>

        <div className="text-sm font-medium text-gray-500 dark:text-slate-400">
          Total Centers:{' '}
          <span className="text-gray-900 dark:text-white">
            {centers.length}
          </span>
        </div>
      </div>

      {/* =========================
          Table
      ========================== */}
      <div
        className="
          overflow-hidden
          rounded-lg
          border
          border-gray-200
          dark:border-slate-800
          bg-white
          dark:bg-slate-900
          shadow-sm
          transition-colors
          duration-200
        "
      >
        {loading ? (
          <LoadingState message="Loading centers..." />
        ) : (
          <>
            <CenterTable
              centers={paginatedCenters}
              onEdit={handleOpenModal}
              onToggleStatus={handleToggleStatus}
            />

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredCenters.length}
              itemsPerPage={itemsPerPage}
              itemLabel="centers"
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>

      {/* =========================
          Create / Edit Modal
      ========================== */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          editingCenter
            ? 'Edit Center'
            : 'Create New Center'
        }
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
