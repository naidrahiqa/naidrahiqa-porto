export default function ProjectDetailLoading() {
  return (
    <div className="mx-auto flex w-full max-w-[768px] flex-col pb-16 pt-12 sm:pt-[52px]">
      <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />

      <header className="mt-[22px] flex flex-col">
        <div className="h-3 w-36 animate-pulse rounded bg-surface-2" />
        <div className="mt-3 h-[44px] w-4/5 animate-pulse rounded-xl bg-surface-2" />
        <div className="mt-4 flex max-w-[700px] flex-col gap-2.5">
          <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-surface-2" />
        </div>
        <div className="mt-5 h-3 w-40 animate-pulse rounded bg-surface-2" />
      </header>

      <div className="mt-6 aspect-[768/430] w-full animate-pulse rounded-[18px] bg-surface-2 sm:rounded-3xl" />

      <div className="mt-10 flex flex-col gap-3">
        <div className="h-6 w-40 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-surface-2" />
      </div>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-surface px-5 py-4">
            <div className="h-2.5 w-20 animate-pulse rounded bg-surface-2" />
            <div className="mt-2.5 h-4 w-32 animate-pulse rounded bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
