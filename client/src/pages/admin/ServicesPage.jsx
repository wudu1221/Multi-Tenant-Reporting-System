import React, {
  useState,
  useEffect,
  useMemo,
} from 'react';

import { centerAdminService } from '../../services/centerAdminService';
import { superAdminService } from '../../services/superAdminService';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import LocalServiceTable from '../../components/services/LocalServiceTable';
import LocalServiceForm from '../../components/services/LocalServiceForm';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [localOrgs, setLocalOrgs] = useState([]);
  const [globalServices, setGlobalServices] =
    useState([]);

  const [loading, setLoading] = useState(true);

  // ==========================================
  // SEARCH & PAGINATION
  // ==========================================

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] =
    useState(10);

  // ==========================================
  // MODAL
  // ==========================================

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [editingServiceId, setEditingServiceId] =
    useState(null);

  // ==========================================
  // FORM
  // ==========================================

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    organizationId: '',
    globalServiceId: '',
  });

  const [error, setError] = useState('');

  // ==========================================
  // FETCH INITIAL DATA
  // ==========================================

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [
        svcData,
        orgsData,
        gSvcData,
      ] = await Promise.all([
        centerAdminService.getServices(),
        centerAdminService.getOrganizations(),
        superAdminService.getGlobalServices(),
      ]);

      setServices(svcData || []);
      setLocalOrgs(orgsData || []);
      setGlobalServices(gSvcData || []);
    } catch (err) {
      console.error(
        'Failed to load local services data:',
        err
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filteredServices = useMemo(() => {
    if (!searchTerm.trim()) {
      return services;
    }

    const term = searchTerm
      .toLowerCase()
      .trim();

    return services.filter((service) => {
      const nameMatch = service.name
        ?.toLowerCase()
        .includes(term);

      const codeMatch = service.code
        ?.toLowerCase()
        .includes(term);

      const orgMatch =
        service.organization?.name
          ?.toLowerCase()
          .includes(term);

      const globalMatch =
        service.globalService?.name
          ?.toLowerCase()
          .includes(term);

      return (
        nameMatch ||
        codeMatch ||
        orgMatch ||
        globalMatch
      );
    });
  }, [services, searchTerm]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages =
    Math.ceil(
      filteredServices.length / itemsPerPage
    ) || 1;

  const paginatedServices = useMemo(() => {
    const startIndex =
      (currentPage - 1) * itemsPerPage;

    return filteredServices.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [
    filteredServices,
    currentPage,
    itemsPerPage,
  ]);

  // ==========================================
  // AVAILABLE GLOBAL SERVICES
  // ==========================================

  const availableGlobalServices = useMemo(() => {
    if (!formData.organizationId) {
      return [];
    }

    const selectedLocalOrg = localOrgs.find(
      (org) =>
        org.id === formData.organizationId
    );

    if (!selectedLocalOrg) {
      return [];
    }

    const targetGlobalOrgId =
      selectedLocalOrg.globalOrganizationId ||
      selectedLocalOrg.globalOrganization?.id;

    return globalServices.filter((globalService) => {
      if (targetGlobalOrgId) {
        return (
          globalService.globalOrganizationId ===
            targetGlobalOrgId ||
          globalService.globalOrganization?.id ===
            targetGlobalOrgId
        );
      }

      const localName =
        selectedLocalOrg.name
          ?.toLowerCase()
          .trim();

      const globalOrgName =
        globalService.globalOrganization?.name
          ?.toLowerCase()
          .trim();

      return Boolean(
        localName &&
          globalOrgName &&
          localName === globalOrgName
      );
    });
  }, [
    formData.organizationId,
    localOrgs,
    globalServices,
  ]);

  // ==========================================
  // CREATE MODAL
  // ==========================================

  const handleOpenCreateModal = () => {
    setEditingServiceId(null);

    setFormData({
      name: '',
      code: '',
      organizationId: '',
      globalServiceId: '',
    });

    setError('');
    setIsModalOpen(true);
  };

  // ==========================================
  // EDIT MODAL
  // ==========================================

  const handleOpenEditModal = (service) => {
    setEditingServiceId(service.id);

    setFormData({
      name: service.name || '',
      code: service.code || '',
      organizationId:
        service.organizationId ||
        service.organization?.id ||
        '',
      globalServiceId:
        service.globalServiceId || '',
    });

    setError('');
    setIsModalOpen(true);
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const handleCloseModal = () => {
    setIsModalOpen(false);

    setEditingServiceId(null);

    setFormData({
      name: '',
      code: '',
      organizationId: '',
      globalServiceId: '',
    });

    setError('');
  };

  // ==========================================
  // ORGANIZATION CHANGE
  // ==========================================

  const handleOrganizationChange = (e) => {
    const orgId = e.target.value;

    setFormData((prev) => ({
      ...prev,
      organizationId: orgId,
      globalServiceId: '',
    }));
  };

  // ==========================================
  // GLOBAL SERVICE SELECT
  // ==========================================

  const handleGlobalSelect = (e) => {
    const selectedId = e.target.value;

    if (!selectedId) {
      setFormData((prev) => ({
        ...prev,
        globalServiceId: '',
      }));

      return;
    }

    const selectedGlobal =
      availableGlobalServices.find(
        (service) =>
          service.id === selectedId
      );

    if (selectedGlobal) {
      setFormData((prev) => ({
        ...prev,
        name:
          selectedGlobal.name || prev.name,
        code:
          selectedGlobal.code || prev.code,
        globalServiceId:
          selectedGlobal.id,
      }));
    }
  };

  // ==========================================
  // TOGGLE STATUS
  // ==========================================

  const handleToggleStatus = async (
    serviceId,
    currentStatus
  ) => {
    try {
      await centerAdminService.toggleServiceStatus(
        serviceId,
        !currentStatus
      );

      setServices((prev) =>
        prev.map((service) =>
          service.id === serviceId
            ? {
                ...service,
                isActive: !currentStatus,
              }
            : service
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to update service status.'
      );
    }
  };

  // ==========================================
  // TOGGLE FINANCIAL REPORTING
  // ==========================================

  const handleToggleFinancials = async (
    serviceId,
    currentStatus
  ) => {
    try {
      await centerAdminService.toggleServiceFinancialReporting(
        serviceId,
        !currentStatus
      );

      setServices((prev) =>
        prev.map((service) =>
          service.id === serviceId
            ? {
                ...service,
                moneyReportingEnabled:
                  !currentStatus,
              }
            : service
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to update financial settings.'
      );
    }
  };

  // ==========================================
  // DELETE
  // ==========================================

  const handleDeleteService = async (
    serviceId
  ) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this service?'
      )
    ) {
      return;
    }

    try {
      await centerAdminService.deleteService(
        serviceId
      );

      setServices((prev) =>
        prev.filter(
          (service) =>
            service.id !== serviceId
        )
      );

      if (
        currentPage > 1 &&
        paginatedServices.length === 1
      ) {
        setCurrentPage((prev) => prev - 1);
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Failed to delete service.'
      );
    }
  };

  // ==========================================
  // CREATE / UPDATE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!formData.organizationId) {
      setError(
        'Please select a local organization.'
      );
      return;
    }

    const payload = {
      ...formData,
      globalServiceId:
        formData.globalServiceId || null,
    };

    try {
      if (editingServiceId) {
        await centerAdminService.updateService(
          editingServiceId,
          payload
        );
      } else {
        await centerAdminService.createService(
          payload
        );
      }

      handleCloseModal();

      await fetchInitialData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${
            editingServiceId
              ? 'update'
              : 'create'
          } service.`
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
            Local Services
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Service offerings configured for local
            organizations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-auto"
        >
          + Add Local Service
        </button>
      </div>

      {/* Search & Rows per Page */}
      <div className="rounded-lg border bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="w-full sm:max-w-md">
            <SearchBox
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              placeholder="Search by name, code, or organization..."
            />
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="whitespace-nowrap">
              Rows per page:
            </span>

            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(
                  Number(e.target.value)
                );

                setCurrentPage(1);
              }}
              className="rounded border border-gray-300 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">

        {loading ? (
          <LoadingState
            message="Loading services..."
          />
        ) : (
          <LocalServiceTable
            services={paginatedServices}
            onToggleStatus={handleToggleStatus}
            onToggleFinancials={
              handleToggleFinancials
            }
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteService}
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
          editingServiceId
            ? 'Edit Local Service'
            : 'New Local Service'
        }
        size="md"
      >
        <LocalServiceForm
          formData={formData}
          setFormData={setFormData}
          localOrgs={localOrgs}
          availableGlobalServices={
            availableGlobalServices
          }
          error={error}
          editingServiceId={editingServiceId}
          onOrganizationChange={
            handleOrganizationChange
          }
          onGlobalSelect={handleGlobalSelect}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>

    </div>
  );
}