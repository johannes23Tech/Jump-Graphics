import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading placeholder for the Selected Work catalog. Shown while portfolio
 * data resolves so the landing page never jumps from empty to full cards.
 */
export function WorkGallerySkeleton() {
  return (
    <section
      id="work"
      aria-busy="true"
      aria-label="Loading selected work"
      className="border-y border-neutral-200/70 bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-9 w-80 max-w-full" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <Skeleton className="h-4 w-2/3 max-w-md" />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 rounded-2xl border border-neutral-200 bg-brand-surface/70 p-4 sm:p-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-28 rounded-full" />
          ))}
          <Skeleton className="ml-auto hidden h-4 w-32 sm:block" />
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
            >
              <Skeleton className="aspect-[4/5] w-full rounded-none" />
              <div className="space-y-2 p-5">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
