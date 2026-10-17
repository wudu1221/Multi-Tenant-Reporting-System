export default function RoleBadge({ role }) {
  return (
    <span
      className="
        inline-flex items-center rounded-md border
        border-gray-200 bg-gray-100 px-2.5 py-0.5
        text-xs font-semibold text-gray-800
        dark:border-slate-600 dark:bg-slate-800
        dark:text-slate-200
      "
    >
      {role}
    </span>
  );
}
