
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function StaffFeedback({ type, message }) {
  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-4 text-sm transition-colors duration-200 ${
        isSuccess
          ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/50 dark:text-green-300'
          : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      )}

      <span>{message}</span>
    </div>
  );
}
