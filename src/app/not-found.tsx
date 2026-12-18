import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 pt-12 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="font-display text-5xl font-extrabold tracking-tight text-foreground sm:text-7xl">
        Page not found
      </h1>
      <p className="max-w-sm text-sm leading-relaxed text-muted">
        Halaman yang kamu cari gak ada atau sudah dipindah.
      </p>
      <Link
        href="/"
        className="mt-4 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 active:scale-[0.98]"
      >
        Back home
      </Link>
    </div>
  );
}
