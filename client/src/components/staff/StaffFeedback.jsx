import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function StaffFeedback({ type, message }) {
  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div
      className={`p-4 rounded-lg text-sm flex items-start gap-3 ${
        isSuccess
          ? 'bg-green-50 text-green-800 border border-green-200'
          : 'bg-red-50 text-red-800 border border-red-200'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
      )}

      <span>{message}</span>
    </div>
  );
}