import { useState } from 'react';

import { useAuth } from '../../context/AuthContext';

import {
  KeyRound,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';

export default function ChangePasswordModal({
  isOpen,
  onClose,
}) {
  const { changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] =
    useState('');

  const [newPassword, setNewPassword] =
    useState('');

  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isSubmitting) return;

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);

    setError('');
    setSuccess('');

    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError(
        'New password must be at least 6 characters long.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await changePassword(
        currentPassword,
        newPassword
      );

      setSuccess(
        res?.message ||
          'Password changed successfully!'
      );

      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to change password. Please verify your current password.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const PasswordToggle = ({
    visible,
    onClick,
    label,
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
      aria-label={label}
    >
      {visible ? (
        <EyeOff className="w-4 h-4" />
      ) : (
        <Eye className="w-4 h-4" />
      )}
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4"
      onMouseDown={(e) => {
        if (
          e.target === e.currentTarget &&
          !isSubmitting
        ) {
          handleClose();
        }
      }}
    >
      <div
        className="
          w-full max-w-md
          max-h-[calc(100vh-24px)]
          sm:max-h-[calc(100vh-40px)]
          overflow-y-auto
          bg-white
          rounded-xl
          shadow-2xl
          border border-slate-200
        "
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-800">
                Change Password
              </h3>

              <p className="text-xs text-slate-500 mt-0.5">
                Update your security credentials
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-2 -mr-2 -mt-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
            aria-label="Close change password dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm flex items-start gap-2 rounded-lg">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* Current password */}
            <div>
              <label
                htmlFor="current-password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Current Password
              </label>

              <div className="relative">
                <input
                  id="current-password"
                  type={
                    showCurrentPassword
                      ? 'text'
                      : 'password'
                  }
                  required
                  autoComplete="current-password"
                  className="w-full px-3 py-2.5 pr-11 bg-slate-50 border border-slate-300 text-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) =>
                    setCurrentPassword(e.target.value)
                  }
                />

                <PasswordToggle
                  visible={showCurrentPassword}
                  onClick={() =>
                    setShowCurrentPassword(
                      (prev) => !prev
                    )
                  }
                  label={
                    showCurrentPassword
                      ? 'Hide current password'
                      : 'Show current password'
                  }
                />
              </div>
            </div>

            {/* New password */}
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                New Password
              </label>

              <div className="relative">
                <input
                  id="new-password"
                  type={
                    showNewPassword
                      ? 'text'
                      : 'password'
                  }
                  required
                  autoComplete="new-password"
                  className="w-full px-3 py-2.5 pr-11 bg-slate-50 border border-slate-300 text-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                />

                <PasswordToggle
                  visible={showNewPassword}
                  onClick={() =>
                    setShowNewPassword(
                      (prev) => !prev
                    )
                  }
                  label={
                    showNewPassword
                      ? 'Hide new password'
                      : 'Show new password'
                  }
                />
              </div>

              <p className="text-[11px] text-slate-400 mt-1">
                Minimum 6 characters.
              </p>
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Confirm New Password
              </label>

              <div className="relative">
                <input
                  id="confirm-password"
                  type={
                    showConfirmPassword
                      ? 'text'
                      : 'password'
                  }
                  required
                  autoComplete="new-password"
                  className="w-full px-3 py-2.5 pr-11 bg-slate-50 border border-slate-300 text-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                />

                <PasswordToggle
                  visible={showConfirmPassword}
                  onClick={() =>
                    setShowConfirmPassword(
                      (prev) => !prev
                    )
                  }
                  label={
                    showConfirmPassword
                      ? 'Hide confirmation password'
                      : 'Show confirmation password'
                  }
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}