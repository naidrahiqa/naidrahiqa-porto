export default function AboutLoading() {
  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-12">
        <header>
          <div className="h-[56px] w-[min(420px,80%)] animate-pulse rounded-xl bg-surface-2" />
          <div className="mt-4 flex flex-col gap-2.5">
            <div className="h-4 w-full max-w-[520px] animate-pulse rounded bg-surface-2" />
            <div className="h-4 w-3/4 max-w-[420px] animate-pulse rounded bg-surface-2" />
          </div>
        </header>

        <div className="flex items-center gap-5 rounded-[20px] border border-border bg-surface p-5 sm:p-6">
          <div className="h-[88px] w-[88px] shrink-0 animate-pulse rounded-[18px] bg-surface-2" />
          <div className="min-w-0 flex-1">
            <div className="h-5 w-40 animate-pulse rounded bg-surface-2" />
            <div className="mt-2.5 h-3 w-full animate-pulse rounded bg-surface-2" />
            <div className="mt-2 h-3 w-24 animate-pulse rounded bg-surface-2" />
          </div>
        </div>
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-4 sm:mt-12 sm:grid-cols-4 sm:gap-y-0">
        {[1, 2, 3, 4].map((i) => (
          <div key={i}>
            <div className="h-9 w-16 animate-pulse rounded bg-surface-2" />
            <div className="mt-2 h-2.5 w-24 animate-pulse rounded bg-surface-2" />
          </div>
        ))}
      </dl>

      <div className="mt-10 flex max-w-[840px] flex-col gap-3 sm:mt-12">
        <div className="h-5 w-full animate-pulse rounded bg-surface-2" />
        <div className="h-5 w-11/12 animate-pulse rounded bg-surface-2" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-surface-2" />
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {[1, 2].map((i) => (
          <div key={i} className="border-t border-border pt-4">
            <div className="h-4 w-32 animate-pulse rounded bg-surface-2" />
            <div className="mt-3 h-3 w-full animate-pulse rounded bg-surface-2" />
            <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-surface-2" />
          </div>
        ))}
      </div>

      <div className="mt-12 h-[196px] w-full animate-pulse rounded-[20px] bg-surface-2" />
    </div>
  );
}
