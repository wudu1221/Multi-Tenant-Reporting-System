import { useState, useEffect, useMemo } from 'react';
import {
  History,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import api from '../../services/api/axios';

import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';

import StaffHistoryTable from '../../components/staff/StaffHistoryTable';
import StaffReportEditForm from '../../components/staff/StaffReportEditForm';

export default function StaffHistory() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Edit modal
  const [selectedReport, setSelectedReport] =
    useState(null);

  const [editItems, setEditItems] = useState([]);

  const [isUpdating, setIsUpdating] =
    useState(false);

  // Feedback
  const [feedback, setFeedback] = useState({
    type: '',
    message: '',
  });

  // ---------------------------------------
  // Fetch history
  // ---------------------------------------

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        '/reports/my-reports'
      );

      setReports(
        Array.isArray(response.data)
          ? response.data
          : response.data.reports || []
      );
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Failed to fetch submission history.',
      });
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------
  // Reset page when search changes
  // ---------------------------------------

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // ---------------------------------------
  // Date helpers
  // ---------------------------------------

  const formatDate = (dateString) => {
    if (!dateString) {
      return 'N/A';
    }

    const parsed = new Date(dateString);

    return isNaN(parsed.getTime())
      ? 'N/A'
      : parsed.toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    if (!dateString) {
      return 'N/A';
    }

    const parsed = new Date(dateString);

    return isNaN(parsed.getTime())
      ? 'N/A'
      : parsed.toLocaleString();
  };

  // ---------------------------------------
  // 48-hour rule
  // ---------------------------------------

  const isEditable = (createdAt) => {
    if (!createdAt) {
      return false;
    }

    const reportTime =
      new Date(createdAt).getTime();

    if (isNaN(reportTime)) {
      return false;
    }

    const currentTime = new Date().getTime();

    const hoursDifference =
      (currentTime - reportTime) /
      (1000 * 60 * 60);

    return hoursDifference <= 48;
  };

  // ---------------------------------------
  // Search
  // ---------------------------------------

  const filteredReports = useMemo(() => {
    const term = searchQuery
      .toLowerCase()
      .trim();

    if (!term) {
      return reports;
    }

    return reports.filter((report) => {
      const reportDate =
        report.reportDate || report.date;

      const formattedDate =
        formatDate(reportDate).toLowerCase();

      const formattedDateTime =
        formatDateTime(
          report.createdAt
        ).toLowerCase();

      const itemCount = String(
        report.items?.length || 0
      );

      const status = isEditable(
        report.createdAt
      )
        ? 'editable'
        : 'locked';

      return (
        formattedDate.includes(term) ||
        formattedDateTime.includes(term) ||
        itemCount.includes(term) ||
        status.includes(term)
      );
    });
  }, [reports, searchQuery]);

  // ---------------------------------------
  // Pagination
  // ---------------------------------------

  const totalPages =
    Math.ceil(
      filteredReports.length /
        itemsPerPage
    ) || 1;

  const paginatedReports = useMemo(() => {
    const startIndex =
      (currentPage - 1) * itemsPerPage;

    return filteredReports.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [
    filteredReports,
    currentPage,
    itemsPerPage,
  ]);

  // ---------------------------------------
  // Open edit modal
  // ---------------------------------------

  const handleOpenEditModal = (report) => {
    setSelectedReport(report);

    setEditItems(
      (report.items || []).map((item) => ({
        id: item.id,

        serviceId:
          item.serviceId ||
          item.localServiceId,

        serviceName:
          item.service?.name ||
          item.localService?.name ||
          'Service',

        serviceCount:
          item.serviceCount ?? '',

        moneyReceived:
          item.moneyReceived ?? '',

        moneyReportingEnabled:
          item.service
            ?.moneyReportingEnabled ??
          true,
      }))
    );
  };

  // ---------------------------------------
  // Close edit modal
  // ---------------------------------------

  const handleCloseEditModal = () => {
    if (isUpdating) {
      return;
    }

    setSelectedReport(null);
    setEditItems([]);
  };

  // ---------------------------------------
  // Change item
  // ---------------------------------------

  const handleItemChange = (
    index,
    field,
    value
  ) => {
    const updated = [...editItems];

    updated[index][field] = value;

    setEditItems(updated);
  };

  // ---------------------------------------
  // Update report
  // ---------------------------------------

  const handleUpdateReport = async (e) => {
    e.preventDefault();

    setIsUpdating(true);

    setFeedback({
      type: '',
      message: '',
    });

    try {
      await api.put(
        `/reports/${selectedReport.id}`,
        {
          items: editItems.map((item) => ({
            serviceId: item.serviceId,

            serviceCount:
              parseInt(
                item.serviceCount,
                10
              ) || 0,

            moneyReceived:
              parseFloat(
                item.moneyReceived
              ) || 0,
          })),
        }
      );

      setFeedback({
        type: 'success',
        message:
          'Report updated successfully!',
      });

      setSelectedReport(null);
      setEditItems([]);

      fetchHistory();
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Failed to update report within 48-hour limit.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // ---------------------------------------
  // Loading
  // ---------------------------------------

  if (loading) {
    return (
      <LoadingState message="Loading history logs..." />
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* =====================================
          Header
      ====================================== */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            My Submission History
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View previous daily logs. Reports remain
            editable for 48 hours after creation.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <History className="h-5 w-5" />
        </div>
      </div>

      {/* =====================================
          Feedback
      ====================================== */}
      {feedback.message && (
        <div
          className={`flex items-start gap-2 rounded-lg border p-4 text-sm ${
            feedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}

          <span>{feedback.message}</span>
        </div>
      )}

      {/* =====================================
          Search
      ====================================== */}
      <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <SearchBox
            value={searchQuery}
            onChange={(e) =>
              setSearchQuery(e.target.value)
            }
            placeholder="Search by date, status, or item count..."
          />
        </div>

        <div className="text-sm text-gray-500">
          Total Reports:{' '}
          <span className="font-semibold text-gray-900">
            {reports.length}
          </span>
        </div>
      </div>

      {/* =====================================
          Table
      ====================================== */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <StaffHistoryTable
          reports={paginatedReports}
          isEditable={isEditable}
          formatDate={formatDate}
          formatDateTime={formatDateTime}
          onEdit={handleOpenEditModal}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredReports.length}
          itemsPerPage={itemsPerPage}
          itemLabel="reports"
          onPageChange={setCurrentPage}
        />
      </div>

      {/* =====================================
          Edit Modal
      ====================================== */}
      <Modal
        isOpen={Boolean(selectedReport)}
        onClose={handleCloseEditModal}
        title={
          selectedReport
            ? `Edit Report (${formatDate(
                selectedReport.reportDate ||
                  selectedReport.date
              )})`
            : 'Edit Report'
        }
        size="lg"
      >
        {selectedReport && (
          <StaffReportEditForm
            editItems={editItems}
            selectedReport={selectedReport}
            formatDate={formatDate}
            isUpdating={isUpdating}
            onItemChange={handleItemChange}
            onSubmit={handleUpdateReport}
            onCancel={handleCloseEditModal}
          />
        )}
      </Modal>
    </div>
  );
}