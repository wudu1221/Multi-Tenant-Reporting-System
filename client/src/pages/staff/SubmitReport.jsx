
import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';

import api from '../../services/api/axios';

import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';

import StaffReportHeader from '../../components/staff/StaffReportHeader';
import StaffReportServiceRow from '../../components/staff/StaffReportServiceRow';
import StaffFeedback from '../../components/staff/StaffFeedback';

export default function SubmitReport() {
  const [services, setServices] = useState([]);
  const [formValues, setFormValues] = useState({});

  const [reportDate, setReportDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [feedback, setFeedback] = useState({
    type: '',
    message: '',
  });

  // --------------------------------------------------
  // Date bounds
  // --------------------------------------------------

  const todayObj = new Date();

  const maxDate = todayObj
    .toISOString()
    .split('T')[0];

  const yesterdayObj = new Date();

  yesterdayObj.setDate(todayObj.getDate() - 1);

  const minDate = yesterdayObj
    .toISOString()
    .split('T')[0];

  // --------------------------------------------------
  // Fetch active services
  // --------------------------------------------------

  useEffect(() => {
    fetchActiveServices();
  }, []);

  const fetchActiveServices = async () => {
    try {
      setLoading(true);

      const response = await api.get('/reports/my-services');

      const serviceData = Array.isArray(response.data)
        ? response.data
        : response.data.services ||
          response.data.data ||
          [];

      setServices(serviceData);

      // Initialize form values
      const initialValues = {};

      serviceData.forEach((service) => {
        initialValues[service.id] = {
          serviceCount: '',
          moneyReceived: '',
        };
      });

      setFormValues(initialValues);
    } catch (err) {
      console.error(
        'API Error Details:',
        err.response?.data || err.message
      );

      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Failed to load organization services.',
      });
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // Input change
  // --------------------------------------------------

  const handleInputChange = (
    serviceId,
    field,
    value
  ) => {
    setFormValues((prev) => ({
      ...prev,

      [serviceId]: {
        ...prev[serviceId],
        [field]: value,
      },
    }));
  };

  // --------------------------------------------------
  // Submit report
  // --------------------------------------------------

const handleSubmit = async (e) => {
  e.preventDefault();

  setSubmitting(true);
  setFeedback({ type: '', message: '' });

  try {
    // Validate report date
    if (reportDate < minDate || reportDate > maxDate) {
      setFeedback({
        type: 'error',
        message: 'Reports can only be submitted for yesterday or today.',
      });
      return;
    }

    const items = [];

    // Validate only services with a count entered
    for (const service of services) {
      const values = formValues[service.id] || {};
      const rawCount = values.serviceCount ?? '';
      const rawMoney = values.moneyReceived ?? '';

      const countEmpty = String(rawCount).trim() === '';
      const moneyEmpty = String(rawMoney).trim() === '';

      // No count and no revenue: service was not performed
      if (countEmpty && moneyEmpty) {
        continue;
      }

      // Revenue cannot be entered without a service count
      if (countEmpty && !moneyEmpty) {
        throw new Error(
          `Enter the service count for "${service.name}" or clear its revenue field.`
        );
      }

      const count = Number(rawCount);

      if (!Number.isInteger(count) || count < 0) {
        throw new Error(
          `Service count for "${service.name}" must be a whole number of zero or greater.`
        );
      }

      // Count zero means the service was not performed
      if (count === 0) {
        if (!moneyEmpty) {
          throw new Error(
            `Clear the revenue field for "${service.name}" because its service count is zero.`
          );
        }

        continue;
      }

      const isMoneyEnabled =
        service.moneyReportingEnabled ??
        service.hasFinancials ??
        true;

      let moneyReceived = null;

      // Revenue is optional, even when enabled
      if (isMoneyEnabled && !moneyEmpty) {
        const money = Number(rawMoney);

        if (!Number.isFinite(money) || money < 0) {
          throw new Error(
            `Revenue for "${service.name}" must be zero or greater.`
          );
        }

        moneyReceived = money;
      }

      items.push({
        serviceId: service.id,
        serviceCount: count,
        moneyReceived,
      });
    }

    // Require at least one service performed
    if (items.length === 0) {
      throw new Error(
        'Enter a positive service count for at least one service before submitting.'
      );
    }

    await api.post('/reports/create', {
      reportDate,
      items,
    });

    setFeedback({
      type: 'success',
      message: 'Daily report submitted successfully!',
    });

    await fetchActiveServices();
  } catch (err) {
    setFeedback({
      type: 'error',
      message:
        err.response?.data?.message ||
        err.message ||
        'Error submitting report. Please check the values and try again.',
    });
  } finally {
    setSubmitting(false);
  }
};

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (loading) {
    return (
      <LoadingState message="Loading active services..." />
    );
  }

  // --------------------------------------------------
  // Empty services
  // --------------------------------------------------

  if (!services.length) {
    return (
      <div className="mx-auto max-w-3xl text-slate-900 transition-colors duration-200 dark:text-slate-100">
        <EmptyState message="No active services are available for reporting." />
      </div>
    );
  }

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="mx-auto max-w-4xl space-y-6 text-slate-900 transition-colors duration-200 dark:text-slate-100">
      {/* Header + Date */}
      <StaffReportHeader
        reportDate={reportDate}
        minDate={minDate}
        maxDate={maxDate}
        onDateChange={setReportDate}
      />

      {/* Feedback */}
      <StaffFeedback
        type={feedback.type}
        message={feedback.message}
      />

      {/* Report Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {services.map((service) => (
          <StaffReportServiceRow
            key={service.id}
            service={service}
            values={formValues[service.id]}
            onChange={handleInputChange}
          />
        ))}

        {/* Submit button */}
        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />

          <span>
            {submitting
              ? 'Submitting...'
              : 'Submit Daily Report'}
          </span>
        </button>
      </form>
    </div>
  );
}
