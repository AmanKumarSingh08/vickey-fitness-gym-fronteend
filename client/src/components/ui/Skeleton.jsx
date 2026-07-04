function Skeleton({ className = "" }) {
  return <div className={`skeleton ${className}`} />;
}
function StatCardSkeleton() {
  return <div className="card p-5 space-y-3">
      <div className="flex justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-28" />
      <Skeleton className="h-3 w-16" />
    </div>;
}
function TableSkeleton({ rows = 6 }) {
  return <div className="card overflow-hidden">
      <div className="p-4 border-b border-gray-200/60 dark:border-white/[0.06]">
        <Skeleton className="h-10 w-full max-w-xs" />
      </div>
      <div className="divide-y divide-gray-200/60 dark:divide-white/[0.04]">
        {Array.from({ length: rows }).map((_, i) => <div key={i} className="p-4 flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24 hidden sm:block" />
            <Skeleton className="h-4 w-20 hidden md:block" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>)}
      </div>
    </div>;
}
export {
  Skeleton,
  StatCardSkeleton,
  TableSkeleton
};
