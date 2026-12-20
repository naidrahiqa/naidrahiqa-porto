export default function SchoolClassLoading() {
  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />

      <header className="mt-7">
        <div className="h-[56px] w-56 animate-pulse rounded-xl bg-surface-2" />
        <div className="mt-4 flex flex-col gap-2.5">
          <div className="h-4 w-full max-w-[560px] animate-pulse rounded bg-surface-2" />
          <div className="h-4 w-2/3 max-w-[380px] animate-pulse rounded bg-surface-2" />
        </div>
        <div className="mt-3 h-3 w-44 animate-pulse rounded bg-surface-2" />
      </header>

      <div className="mt-10 flex min-h-24 items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-[18px]">
        <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-surface-2" />
        <div className="min-w-0 flex-1">
          <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-4 w-40 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-surface-2" />
        </div>
      </div>

      <section className="mt-14">
        <div className="flex items-end justify-between border-b border-border pb-2.5">
          <div className="h-8 w-36 animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-24 animate-pulse rounded bg-surface-2" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4"
            >
              <div>
                <div className="h-4 w-32 animate-pulse rounded bg-surface-2" />
                <div className="mt-2 h-3 w-20 animate-pulse rounded bg-surface-2" />
              </div>
              <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-surface-2" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
