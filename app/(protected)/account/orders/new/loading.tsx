import { Skeleton } from "@/components/ui/skeleton";

export default function NewOrderLoading() {
  return (
    <div
      className="bg-white"
      aria-busy="true"
      aria-label="Loading order workspace"
    >
      <div className="border-b border-[#E5E7EB] bg-[#FDF8F2]">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-7 sm:px-6 lg:px-8">
          <Skeleton className="h-3 w-52" />
          <Skeleton className="mt-5 h-11 w-full max-w-xl" />
          <Skeleton className="mt-4 h-4 w-full max-w-2xl" />
          <Skeleton className="mt-2 h-4 w-3/4 max-w-xl" />
          <div className="mt-6 flex gap-2 overflow-hidden">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-24 shrink-0 rounded-full" />
            ))}
          </div>
        </div>
      </div>
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex gap-3">
            <Skeleton className="h-10 w-32 rounded-full" />
            <Skeleton className="h-10 w-32 rounded-full" />
          </div>
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[252px_minmax(0,1fr)] lg:px-8 xl:grid-cols-[252px_minmax(0,1fr)_360px]">
        <div className="hidden lg:block">
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5">
            <Skeleton className="h-5 w-20" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white"
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-9 w-28 rounded-full" />
              </div>
            </div>
          ))}
        </div>
        <div className="order-first xl:order-none">
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-7 w-32" />
            <Skeleton className="mt-4 h-20 w-full rounded-2xl" />
            <div className="mt-5 space-y-3">
              <Skeleton className="h-4 w-28" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-9 w-24 rounded-full" />
                ))}
              </div>
            </div>
            <Skeleton className="mt-5 h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
