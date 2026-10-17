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
const [services, setServices] = useState([]);

// Search & pagination
const [searchQuery, setSearchQuery] = useState('');
const [currentPage, setCurrentPage] = useState(1);
const [itemsPerPage] = useState(10);

// Edit modal
const [selectedReport, setSelectedReport] = useState(null);
const [editItems, setEditItems] = useState([]);
const [isUpdating, setIsUpdating] = useState(false);

// Feedback
const [feedback, setFeedback] = useState({
type: '',
message: '',
});

// Fetch history
useEffect(() => {
fetchHistory();
}, []);

const fetchHistory = async () => {
  try {
    setLoading(true);

    // Load report history independently
    const reportsResponse = await api.get('/reports/my-reports');
    const reportsData = reportsResponse.data;

    setReports(
      Array.isArray(reportsData.reports)
        ? reportsData.reports
        : Array.isArray(reportsData.data)
          ? reportsData.data
          : Array.isArray(reportsData)
            ? reportsData
            : []
    );

    // Load active services separately.
    // Failure here must not hide historical reports.
    try {
      const servicesResponse = await api.get('/reports/my-services');
      const servicesData = servicesResponse.data;

      setServices(
        Array.isArray(servicesData.data)
          ? servicesData.data
          : Array.isArray(servicesData.services)
            ? servicesData.services
            : Array.isArray(servicesData)
              ? servicesData
              : []
      );
    } catch {
      setServices([]);
    }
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

// Reset page when search changes
useEffect(() => {
setCurrentPage(1);
}, [searchQuery]);

// Date helpers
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

// 48-hour editing rule
const isEditable = (createdAt) => {
if (!createdAt) {
return false;
}

const reportTime = new Date(createdAt).getTime();

if (isNaN(reportTime)) {
  return false;
}

const currentTime = new Date().getTime();

const hoursDifference =
  (currentTime - reportTime) / (1000 * 60 * 60);

return hoursDifference <= 48;

};

// Search
const filteredReports = useMemo(() => {
const term = searchQuery.toLowerCase().trim();

if (!term) {
  return reports;
}

return reports.filter((report) => {
  const reportDate = report.reportDate || report.date;

  const formattedDate =
    formatDate(reportDate).toLowerCase();

  const formattedDateTime =
    formatDateTime(report.createdAt).toLowerCase();

  const itemCount = String(
    report.items?.length || 0
  );

  const status = isEditable(report.createdAt)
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

// Pagination
const totalPages =
Math.ceil(filteredReports.length / itemsPerPage) || 1;

const paginatedReports = useMemo(() => {
const startIndex = (currentPage - 1) * itemsPerPage;

return filteredReports.slice(
  startIndex,
  startIndex + itemsPerPage
);

}, [filteredReports, currentPage, itemsPerPage]);

// Open edit modal
const handleOpenEditModal = (report) => {
  setSelectedReport(report);

  const existingItems = report.items || [];

  // Show every active service, filling in values for
  // services that were already included in this report.
  const formItems = services.map((service) => {
    const existingItem = existingItems.find(
      (item) =>
        (item.serviceId || item.localServiceId) === service.id
    );

    return {
      id: existingItem?.id || service.id,
      serviceId: service.id,
      serviceName: service.name,
      serviceCount: existingItem?.serviceCount ?? '',
      moneyReceived: existingItem?.moneyReceived ?? '',
      moneyReportingEnabled:
        service.moneyReportingEnabled ??
        service.hasFinancials ??
        true,
    };
  });

  setEditItems(formItems);
};

// Close edit modal
const handleCloseEditModal = () => {
if (isUpdating) {
return;
}

setSelectedReport(null);
setEditItems([]);

};

// Change item
const handleItemChange = (index, field, value) => {
const updated = [...editItems];

updated[index][field] = value;

setEditItems(updated);


};

// Update report
const handleUpdateReport = async (e) => {
  e.preventDefault();

  setIsUpdating(true);
  setFeedback({ type: '', message: '' });

  try {
    const items = [];

    for (const item of editItems) {
      const rawCount = item.serviceCount ?? '';
      const rawMoney = item.moneyReceived ?? '';

      const countEmpty = String(rawCount).trim() === '';
      const moneyEmpty = String(rawMoney).trim() === '';

      // Skip services with no count and no revenue
      if (countEmpty && moneyEmpty) {
        continue;
      }

      if (countEmpty && !moneyEmpty) {
        throw new Error(
          `Enter the service count for "${item.serviceName}" or clear its revenue field.`
        );
      }

      const count = Number(rawCount);

      if (!Number.isInteger(count) || count < 0) {
        throw new Error(
          `Service count for "${item.serviceName}" must be a whole number of zero or greater.`
        );
      }

      if (count === 0) {
        if (!moneyEmpty) {
          throw new Error(
            `Clear the revenue field for "${item.serviceName}" because its service count is zero.`
          );
        }

        continue;
      }

      let moneyReceived = null;

      if (item.moneyReportingEnabled && !moneyEmpty) {
        const money = Number(rawMoney);

        if (!Number.isFinite(money) || money < 0) {
          throw new Error(
            `Revenue for "${item.serviceName}" must be zero or greater.`
          );
        }

        moneyReceived = money;
      }

      items.push({
        serviceId: item.serviceId,
        serviceCount: count,
        moneyReceived,
      });
    }

    if (items.length === 0) {
      throw new Error(
        'Enter a positive service count for at least one service before saving.'
      );
    }

    await api.put(`/reports/${selectedReport.id}`, { items });

    setFeedback({
      type: 'success',
      message: 'Report updated successfully!',
    });

    setSelectedReport(null);
    setEditItems([]);

    await fetchHistory();
  } catch (err) {
    setFeedback({
      type: 'error',
      message:
        err.response?.data?.message ||
        err.message ||
        'Failed to update the report.',
    });
  } finally {
    setIsUpdating(false);
  }
};

// Loading
if (loading) {
return ( <LoadingState message="Loading history logs..." />
);
}

return ( <div className="mx-auto w-full max-w-6xl space-y-6 text-slate-900 transition-colors duration-200 dark:text-slate-100">
{/* Header */} <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-6"> <div> <h1 className="text-xl font-bold text-gray-800 dark:text-white">
My Submission History </h1>

      <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
        View previous daily logs. Reports remain
        editable for 48 hours after creation.
      </p>
    </div>

    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
      <History className="h-5 w-5" />
    </div>
  </div>

  {/* Feedback */}
  {feedback.message && (
    <div
      className={`flex items-start gap-2 rounded-lg border p-4 text-sm ${
        feedback.type === 'success'
          ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/50 dark:text-green-300'
          : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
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

  {/* Search */}
  <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
    <div className="w-full sm:max-w-md">
      <SearchBox
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search by date, status, or item count..."
      />
    </div>

    <div className="text-sm text-gray-500 dark:text-slate-400">
      Total Reports:{' '}
      <span className="font-semibold text-gray-900 dark:text-white">
        {reports.length}
      </span>
    </div>
  </div>

  {/* Table */}
  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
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

  {/* Edit Modal */}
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
