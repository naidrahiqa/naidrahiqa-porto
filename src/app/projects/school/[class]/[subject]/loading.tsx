export default function SchoolSubjectLoading() {
  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />

      <header className="mt-7">
        <div className="h-3 w-32 animate-pulse rounded bg-surface-2" />
        <div className="mt-2.5 h-[56px] w-72 max-w-full animate-pulse rounded-xl bg-surface-2" />
        <div className="mt-4 h-4 w-72 max-w-full animate-pulse rounded bg-surface-2" />
      </header>

      <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-border bg-surface"
          >
            <div className="h-[114px] animate-pulse bg-surface-2" />
            <div className="p-4">
              <div className="h-2.5 w-24 animate-pulse rounded bg-surface-2" />
              <div className="mt-2.5 h-4 w-3/4 animate-pulse rounded bg-surface-2" />
              <div className="mt-2 h-3 w-full animate-pulse rounded bg-surface-2" />
              <div className="mt-4 h-3 w-20 animate-pulse rounded bg-surface-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
