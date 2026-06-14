function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-[#2a2d38] rounded animate-pulse ${className}`}
    />
  );
}

/** Card-shaped skeleton matching the JobCard layout */
export function CardSkeleton() {
  return (
    <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-xl p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex-1">
          <SkeletonBlock className="h-4 w-28 mb-2" />
          <SkeletonBlock className="h-3 w-40" />
        </div>
        <SkeletonBlock className="h-5 w-16 rounded-full" />
      </div>
      <div className="flex gap-3 mb-3">
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="h-3 w-24" />
      </div>
      <SkeletonBlock className="h-3 w-32" />
    </div>
  );
}

/** Role grid skeleton: 6 card placeholders */
export function JobsSkeleton() {
  return (
    <>
      <div className="flex items-center gap-1.5 flex-wrap mb-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-7 w-16 rounded-md" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </>
  );
}

/** Task board skeleton: 4 columns with card placeholders */
export function TaskBoardSkeleton() {
  const cols = ['Backlog', 'In Progress', 'Blocked', 'Done'];
  return (
    <div className="grid grid-cols-4 gap-4">
      {cols.map((label, ci) => (
        <div
          key={label}
          className="bg-[#16181d] border border-gray-700/40 rounded-lg p-3"
        >
          <div className="flex items-center justify-between mb-3">
            <SkeletonBlock className="h-3 w-16" />
            <SkeletonBlock className="h-4 w-6 rounded-full" />
          </div>
          {Array.from({ length: ci === 0 ? 3 : ci === 1 ? 2 : ci === 2 ? 1 : 0 }).map(
            (_, i) => (
              <div key={i} className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-3 mb-2">
                <SkeletonBlock className="h-3 w-full mb-2" />
                <SkeletonBlock className="h-4 w-20 rounded-full mb-2" />
                <SkeletonBlock className="h-3 w-24" />
              </div>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

/** System status page skeleton */
export function SystemStatusSkeleton() {
  return (
    <>
      <div className="mb-6">
        <SkeletonBlock className="h-7 w-48 mb-2" />
        <SkeletonBlock className="h-4 w-36" />
      </div>
      <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-5 mb-5">
        <div className="flex items-center gap-4">
          <SkeletonBlock className="h-10 w-10 rounded-full" />
          <div>
            <SkeletonBlock className="h-4 w-36 mb-1.5" />
            <SkeletonBlock className="h-3 w-24" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-4">
            <SkeletonBlock className="h-3 w-10 mb-2" />
            <SkeletonBlock className="h-6 w-16 mb-2" />
            <SkeletonBlock className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
      <SkeletonBlock className="h-4 w-20 mb-3" />
      <div className="grid grid-cols-2 gap-3 mb-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-4">
            <SkeletonBlock className="h-3 w-24 mb-1.5" />
            <SkeletonBlock className="h-3 w-12" />
          </div>
        ))}
      </div>
    </>
  );
}
