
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

    setFeedback({
      type: '',
      message: '',
    });

    // ----------------------------------------------
    // Validate report date
    // ----------------------------------------------

    if (
      reportDate < minDate ||
      reportDate > maxDate
    ) {
      setFeedback({
        type: 'error',
        message:
          'Reports can only be submitted for yesterday or today.',
      });

      setSubmitting(false);
      return;
    }

    // ----------------------------------------------
    // Validate all service fields
    // ----------------------------------------------

    for (const service of services) {
      const values =
        formValues[service.id] || {};

      const isMoneyEnabled =
        service.moneyReportingEnabled ??
        service.hasFinancials ??
        true;

      const countEmpty =
        values.serviceCount === '' ||
        values.serviceCount === undefined;

      const moneyEmpty =
        values.moneyReceived === '' ||
        values.moneyReceived === undefined;

      if (
        countEmpty ||
        (isMoneyEnabled && moneyEmpty)
      ) {
        setFeedback({
          type: 'error',
          message: `Please complete all fields for "${service.name}" before submitting.`,
        });

        setSubmitting(false);
        return;
      }
    }

    // ----------------------------------------------
    // Create report items
    // ----------------------------------------------

    const items = services.map((service) => {
      const values =
        formValues[service.id] || {};

      return {
        serviceId: service.id,

        serviceCount:
          parseInt(values.serviceCount, 10) || 0,

        moneyReceived:
          parseFloat(values.moneyReceived) || 0,
      };
    });

    // ----------------------------------------------
    // Submit to API
    // ----------------------------------------------

    try {
      const formattedDate = new Date(
        reportDate
      )
        .toISOString()
        .split('T')[0];

      await api.post('/reports/create', {
        reportDate: formattedDate,
        items,
      });

      setFeedback({
        type: 'success',
        message:
          'Daily report submitted successfully!',
      });

      // Refresh active services / reset form
      await fetchActiveServices();
    } catch (err) {
      console.error(
        'Submission error:',
        err.response?.data || err.message
      );

      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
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
