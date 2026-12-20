import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 pt-12 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
        404
      </p>
      <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
        Page not found
      </h1>
      <p className="max-w-sm text-[15px] leading-6 text-muted">
        Halaman yang kamu cari gak ada atau sudah dipindah.
      </p>
      <Link
        href="/"
        className="mt-3 inline-flex h-[46px] items-center rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-opacity hover:opacity-90 active:scale-[0.98]"
      >
        Back home
      </Link>
    </div>
  );
}
