import { Skeleton } from "@/components/ui/skeleton";

export function PortalSkeleton() {
  return (
    <div className="flex min-h-dvh w-full" aria-busy="true" aria-label="Loading portal">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card p-4 lg:block">
        <Skeleton className="h-8 w-36" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border px-4 lg:px-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="size-9 rounded-full" />
        </header>

        <main className="flex-1 space-y-6 p-4 lg:p-6">
          <Skeleton className="h-9 w-56" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </main>
      </div>
    </div>
  );
}
