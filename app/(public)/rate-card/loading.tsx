import { Skeleton } from "@/components/ui/skeleton";

export default function RateCardLoading() {
  return (
    <div
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      aria-busy="true"
      aria-label="Loading rate card"
    >
      <div className="max-w-2xl">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-4 h-11 w-60" />
        <Skeleton className="mt-5 h-5 w-full max-w-lg" />
      </div>

      <div className="mt-10 divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:p-6"
          >
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="mt-3 h-4 w-full max-w-md" />
              <Skeleton className="mt-2 h-4 w-2/3 max-w-sm" />
              <Skeleton className="mt-3 h-5 w-36 rounded-full" />
            </div>
            <Skeleton className="h-6 w-24 shrink-0" />
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        <Skeleton className="h-4 w-full max-w-2xl" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
