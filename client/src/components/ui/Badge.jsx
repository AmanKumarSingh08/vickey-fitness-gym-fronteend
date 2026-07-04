function Badge({ children, className = "" }) {
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>;
}
export {
  Badge
};
