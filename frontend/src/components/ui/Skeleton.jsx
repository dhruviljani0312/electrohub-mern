export function SkeletonBlock({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-lg ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden p-3" aria-hidden="true">
      <SkeletonBlock className="aspect-[4/3] w-full rounded-xl" />
      <div className="mt-3.5 space-y-2.5 px-1 pb-1">
        <SkeletonBlock className="h-3 w-16" />
        <SkeletonBlock className="h-5 w-4/5" />
        <div className="flex items-center justify-between pt-2">
          <SkeletonBlock className="h-5 w-20" />
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="container-shell py-10" aria-hidden="true">
      <SkeletonBlock className="mb-8 h-4 w-48" />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <SkeletonBlock className="aspect-[4/3] w-full rounded-2xl" />
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonBlock key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-10 w-3/4" />
          <SkeletonBlock className="h-8 w-36" />
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="container-shell space-y-6 py-10" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="surface-card space-y-3 p-5">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-8 w-28" />
            <SkeletonBlock className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonBlock className="h-72 rounded-2xl" />
        <SkeletonBlock className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export function OrderSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="surface-card space-y-3 p-5">
          <div className="flex justify-between">
            <SkeletonBlock className="h-5 w-36" />
            <SkeletonBlock className="h-6 w-20 rounded-full" />
          </div>
          <SkeletonBlock className="h-4 w-2/3" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
      ))}
    </div>
  );
}
