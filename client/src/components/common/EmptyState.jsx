export default function EmptyState({
  message = 'No data found.',
}) {
  return (
    <div className="p-8 text-center text-sm text-gray-500">
      {message}
    </div>
  );
}