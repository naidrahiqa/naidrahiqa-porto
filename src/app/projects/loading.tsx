export default function ProjectsLoading() {
  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <header>
        <div className="h-[56px] w-[min(560px,85%)] animate-pulse rounded-xl bg-surface-2" />
        <div className="mt-4 flex flex-col gap-2.5">
          <div className="h-4 w-full max-w-[610px] animate-pulse rounded bg-surface-2" />
          <div className="h-4 w-3/4 max-w-[460px] animate-pulse rounded bg-surface-2" />
        </div>
        <div className="mt-3 h-3 w-64 animate-pulse rounded bg-surface-2" />
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-8 w-28 animate-pulse rounded-full border border-border bg-surface"
          />
        ))}
      </div>

      <section className="mt-16">
        <div className="flex items-end justify-between border-b border-border pb-2.5">
          <div className="h-8 w-28 animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
        </div>
        <div className="mt-5 flex flex-col gap-2.5">
          <div className="h-3.5 w-full max-w-[650px] animate-pulse rounded bg-surface-2" />
          <div className="h-3.5 w-2/3 max-w-[460px] animate-pulse rounded bg-surface-2" />
        </div>

        <div className="mt-5 flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex h-[63px] items-center gap-6 px-6 sm:gap-9 sm:px-9">
              <div className="h-9 w-10 shrink-0 animate-pulse rounded bg-surface-2" />
              <div className="min-w-0 flex-1">
                <div className="h-4 w-28 animate-pulse rounded bg-surface-2" />
                <div className="mt-2 h-3 w-48 max-w-full animate-pulse rounded bg-surface-2" />
              </div>
              <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-surface-2" />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex items-end justify-between border-b border-border pb-2.5">
          <div className="h-8 w-44 animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
        </div>
        <div className="mt-7 flex items-center justify-between gap-3">
          <div className="h-9 w-[288px] max-w-full animate-pulse rounded-full bg-surface-2" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-surface-2" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-[30px] w-24 animate-pulse rounded-full border border-border bg-surface"
            />
          ))}
        </div>
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex flex-col rounded-2xl border border-border bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="h-4 w-32 animate-pulse rounded bg-surface-2" />
                <div className="h-3 w-12 animate-pulse rounded bg-surface-2" />
              </div>
              <div className="mt-3 h-3 w-full animate-pulse rounded bg-surface-2" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-surface-2" />
              <div className="mt-5 h-1.5 w-full animate-pulse rounded-full bg-surface-2" />
              <div className="mt-4 h-3 w-24 animate-pulse rounded bg-surface-2" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
