
export default function StatusBadge({ isActive }) {
  return (
    <span
      className={
        isActive
          ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-950/60 text-green-800 dark:text-green-400'
          : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-400'
      }
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

