import { Skeleton } from "@/components/ui/skeleton";

export default function ServicesLoading() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      aria-busy="true"
      aria-label="Loading services"
    >
      <div className="max-w-2xl">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="mt-4 h-11 w-56" />
        <Skeleton className="mt-5 h-5 w-full max-w-lg" />
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-sm"
          >
            <div className="flex-1 p-6">
              <div className="flex items-start justify-between gap-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-7 w-20" />
              </div>
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
              <Skeleton className="mt-2 h-4 w-2/3" />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-neutral-100 px-6 py-4">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-10 w-36" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
