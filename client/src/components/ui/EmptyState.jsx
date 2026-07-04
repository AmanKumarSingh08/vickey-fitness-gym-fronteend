function EmptyState({ icon, label, title, description, action }) {
  return <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-white/[0.04] flex items-center justify-center text-gray-400 dark:text-gray-500 mb-4">
        {icon}
      </div>
      <p className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">{label}</p>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-5">{description}</p>}
      {action}
    </div>;
}
export {
  EmptyState
};
