export default function SearchBox({
  value,
  onChange,
  placeholder = 'Search...',
}) {
  return (
    <div className="w-full">
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500
                   focus:border-blue-500"
      />
    </div>
  );
}