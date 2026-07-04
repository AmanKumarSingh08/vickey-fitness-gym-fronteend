const baseField = "w-full h-11 px-3.5 rounded-xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition";
function Input({ label, error, className = "", ...props }) {
  return <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">{label}</label>}
      <input className={`${baseField} ${error ? "border-rose-500 focus:ring-rose-500/40" : ""} ${className}`} {...props} />
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>;
}
function Textarea({ label, error, className = "", ...props }) {
  return <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">{label}</label>}
      <textarea className={`${baseField} h-auto py-2.5 min-h-[80px] resize-y ${error ? "border-rose-500" : ""} ${className}`} {...props} />
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>;
}
function Select({ label, error, children, className = "", ...props }) {
  return <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">{label}</label>}
      <select className={`${baseField} cursor-pointer ${error ? "border-rose-500" : ""} ${className}`} {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>;
}
export {
  Input,
  Select,
  Textarea
};
