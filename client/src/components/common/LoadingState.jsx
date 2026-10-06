export default function LoadingState({
  message = 'Loading...',
}) {
  return (
    <div className="p-8 text-center text-sm text-gray-500">
      {message}
    </div>
  );
}