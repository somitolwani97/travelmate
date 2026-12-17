import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-sm font-medium text-[#52635D]">{label}</p>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-[#E4DDD2] bg-white shadow-sm"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-[#EAE4DA]" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#EAE4DA]" />
            <div className="h-3 w-full animate-pulse rounded bg-[#F2EDE4]" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#F2EDE4]" />
          </div>
        </div>
      ))}
    </div>
  );
}
