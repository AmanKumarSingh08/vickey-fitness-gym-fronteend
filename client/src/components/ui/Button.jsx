const variants = {
  primary: "bg-brand-600 hover:bg-brand-700 text-white shadow-soft",
  secondary: "bg-gray-100 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.1] text-gray-700 dark:text-gray-200",
  ghost: "hover:bg-gray-100 dark:hover:bg-white/[0.06] text-gray-600 dark:text-gray-300",
  danger: "bg-rose-600 hover:bg-rose-700 text-white shadow-soft",
  outline: "border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/[0.04] text-gray-700 dark:text-gray-200"
};
const sizes = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2"
};
function Button({ variant = "primary", size = "md", className = "", children, ...props }) {
  return <button
    className={`inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
    {...props}
  >
      {children}
    </button>;
}
export {
  Button
};
